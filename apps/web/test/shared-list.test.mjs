import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { SHARED_LANGUAGES, addChanges, addDays, applyChanges, cleanName, cleanText, codeInText, codesInHash, filledLink, isDone, isTrialHost, lastPlace, listInLink, newItemId, nextDue, parseSharedList, placeBeside, returnChange, sentChanges, setLink, sharedHomePath, sharedLink, tickChange, copyLink, cleanNames, namesIn, personOf, shareOut, turnsOf } from "../lib/shared-list.mjs";
import { itemCalendar } from "../lib/shared-list-calendar.mjs";
import { COUNTED_ROUTES } from "../lib/metrics-routes.mjs";
import { PLANNER_SHARE, PLANNER_SHARE_PATH } from "../lib/planner-share.mjs";
import { PUBLIC_PAGES } from "../lib/public-cache.mjs";
import { LIST_LANGUAGE_NAMES } from "../lib/shared-list-names.mjs";
import { LIST_QUESTIONS } from "../lib/shared-list-questions.mjs";
import { LIST_WORDS_BY_LANG, listLanguage } from "../lib/shared-list-words/index.mjs";
import { TODO_MOVE_LANGUAGES, TODO_MOVE_SOURCES, TODO_MOVE_WORDS, todoMovePath } from "../lib/todo-move/index.mjs";
import { dayInCell, listsFrom, readImport, readWorkbook } from "../lib/shared-list-import.mjs";

const NOW = "2027-01-02T10:00:00.000Z";
const list = () => ({ title: "Groceries", source: "web", lang: "en", items: [{ id: "aaaaaaaa1", place: 1, text: "Milk" }, { id: "aaaaaaaa2", place: 2, text: "Rent", every: "month", due: "2027-01-31" }] });

test("a change that is sent twice means the same thing", () => {
  const changes = [{ do: "add", id: "bbbbbbbb1", place: 3, text: "Bread" }, tickChange(list().items[0], true, "Sara", "2027-01-02"), { do: "drop", id: "aaaaaaaa2" }, { do: "title", text: "Weekly" }];
  const once = applyChanges(list(), changes, NOW);
  assert.deepEqual(applyChanges(once, changes, NOW), once);
  assert.deepEqual(once.items, [{ id: "aaaaaaaa1", place: 1, text: "Milk", done: NOW, who: "Sara" }, { id: "bbbbbbbb1", place: 3, text: "Bread" }]);
  assert.equal(once.title, "Weekly");
});

test("a change to an item that is gone does nothing, and null empties a field", () => {
  assert.deepEqual(applyChanges(list(), [{ do: "set", id: "zzzzzzzz1", text: "x" }]), list());
  assert.equal(applyChanges(list(), [{ do: "set", id: "aaaaaaaa2", every: null }]).items[1].every, undefined);
});

test("a repeating item comes back on its next day", () => {
  assert.equal(nextDue("2027-01-31", "month", "2027-01-31"), "2027-02-28");
  assert.equal(nextDue("2027-01-31", "month", "2027-03-01"), "2027-03-31");
  assert.equal(nextDue("2027-01-04", "week", "2027-01-20"), "2027-01-25");
  assert.equal(nextDue("2027-01-01", "weekday", "2027-01-01"), "2027-01-04");
  assert.equal(nextDue("2027-01-09", "day", "2027-01-05"), "2027-01-10");
  assert.equal(nextDue("2028-02-29", "year", "2028-02-29"), "2029-02-28");
  const rent = applyChanges(list(), [tickChange(list().items[1], true, "", "2027-01-31")], NOW).items[1];
  assert.equal(rent.due, "2027-02-28");
  assert.equal(isDone(rent, "2027-02-27"), true);
  assert.equal(isDone(rent, "2027-02-28"), false);
  assert.equal(tickChange(rent, false, "", "2027-02-01").due, "2027-02-01");
  assert.equal(addDays("2027-12-31", 1), "2028-01-01");
});

test("several names on something that comes back take turns, and a tick taken back gives the turn back", () => {
  const item = { id: "aaaaaaaa", place: 1, text: "Bathroom", every: "week", due: "2027-01-09", person: "Sam, Alex, Priya" };
  const list = { title: "x", items: [item], source: "web", lang: "en" };
  assert.deepEqual(turnsOf(item), ["Sam", "Alex", "Priya"]);
  assert.equal(personOf(item), "Sam");
  const ticked = applyChanges(list, [tickChange(item, true, "Sam", "2027-01-09")]);
  assert.equal(ticked.items[0].person, "Alex, Priya, Sam");
  assert.equal(ticked.items[0].due, "2027-01-16");
  assert.deepEqual(applyChanges(ticked, [tickChange(ticked.items[0], false, "", "2027-01-09")]).items[0], item);
  // The same tick from two phones moves the turn once.
  assert.equal(applyChanges(ticked, [tickChange(item, true, "Alex", "2027-01-09")]).items[0].person, "Alex, Priya, Sam");
  // Three weeks, three people, and round again.
  let now = list;
  const did = ["2027-01-09", "2027-01-16", "2027-01-23", "2027-01-30"].map((day) => { const who = personOf(now.items[0]); now = applyChanges(now, [tickChange(now.items[0], true, who, day)]); return who; });
  assert.deepEqual(did, ["Sam", "Alex", "Priya", "Sam"]);
});

test("one name stays, names on something that happens once stay, and a comma in any language divides", () => {
  assert.equal(turnsOf({ every: "week", person: "Sam" }), null);
  assert.equal(turnsOf({ person: "Sam, Alex" }), null);
  assert.equal("person" in tickChange({ id: "aaaaaaaa", person: "Sam, Alex" }, true, "", "2027-01-09"), false);
  assert.deepEqual(namesIn("سامي، ليلى,نور ، "), ["سامي", "ليلى", "نور"]);
  assert.deepEqual(namesIn("さくら、はると、さくら"), ["さくら", "はると"]);
  assert.equal(cleanNames("Sam ,Alex,, https://bad.com"), "Sam, Alex");
  const long = cleanNames(Array.from({ length: 30 }, (_, index) => `Name${index}`));
  assert.ok(long.length <= 120 && /Name\d+$/.test(long));
});

test("the names are shared out so that each task starts with another person", () => {
  const items = [{ id: "a", head: true }, { id: "b", every: "week" }, { id: "c", every: "week" }, { id: "d" }, { id: "e", every: "month" }];
  assert.deepEqual(shareOut(items, ["Sam", "Alex"]).map((change) => [change.id, change.person]), [["b", "Sam, Alex"], ["c", "Alex, Sam"], ["e", "Sam, Alex"]]);
  const sql = read("../../../supabase/migrations/20261226220000_shared_list_turns.sql");
  assert.match(sql, /char_length\(person\) between 1 and 120/);
  assert.match(sql, /char_length\(v_person\) > 120/);
});

test("a removed item can come back as it was, and an item moves one step", () => {
  const items = applyChanges(list(), [{ do: "add", id: "cccccccc1", place: 3, text: "Tea" }]).items;
  const gone = applyChanges({ ...list(), items }, [{ do: "drop", id: "aaaaaaaa2" }]);
  assert.deepEqual(applyChanges(gone, [returnChange(items[1])]).items, items);
  assert.equal(placeBeside(items, "cccccccc1", -1), 1.5);
  assert.equal(placeBeside(items, "aaaaaaaa1", 1), 2.5);
  assert.equal(placeBeside(items, "aaaaaaaa1", -1), null);
  assert.equal(lastPlace({ items }), 3);
});

test("links, codes and names", () => {
  const codes = ["abcdefghijkm", "23456789abcd"];
  assert.equal(sharedLink(codes[0]), "https://zavqera.com/l/abcdefghijkm");
  assert.deepEqual(codesInHash(new URL(setLink(codes)).hash), codes);
  assert.deepEqual(codesInHash("#add=nope.<script>"), []);
  assert.equal(codeInText(`Our list: ${sharedLink(codes[0])} see you`), codes[0]);
  assert.equal(codeInText("https://zavqera.com/shared-list"), null);
  assert.equal(isTrialHost("deploy-preview-309--unique-kringle-3ce321.netlify.app"), true);
  assert.equal(isTrialHost("zavqera.com"), false);
  assert.equal(isTrialHost("deploy-preview-1--x.netlify.app.evil.com"), false);
  assert.match(newItemId(), /^[a-z0-9]{12}$/);
  assert.equal(cleanName("Sara www.x.com"), "");
  assert.equal(cleanName("  Sara\n Ali "), "Sara Ali");
  assert.equal([...cleanText("😀".repeat(300), 255)].length, 255);
});

test("what comes from outside is checked before it is shown or sent", () => {
  assert.equal(parseSharedList({ title: "", items: [] }), null);
  assert.deepEqual(parseSharedList({ title: "A", items: [{ id: "x", place: 2, text: "b", every: "hour", due: "soon" }, { text: "no id" }, { id: "y", place: 1, text: "a", head: true }] }).items, [{ id: "y", place: 1, text: "a", head: true }, { id: "x", place: 2, text: "b" }]);
  assert.equal(sentChanges("x"), null);
  assert.deepEqual(sentChanges([{ do: "drop", id: "a", evil: 1 }]), [{ do: "drop", id: "a" }]);
});

test("plain lines: bullets, ticks and numbers go, quantities stay", () => {
  const found = readImport("Groceries:\n☐ Milk\n- [x] Bread\n• 1.5 l juice\n2 eggs\n- **Tea**");
  assert.equal(found.title, "Groceries");
  assert.deepEqual(found.sections[0].items, [{ text: "Milk" }, { text: "Bread", done: true }, { text: "1.5 l juice" }, { text: "2 eggs" }, { text: "Tea" }]);
  assert.deepEqual(readImport("1. Januar feiern\nMilch").sections[0].items[0], { text: "1. Januar feiern" });
  assert.deepEqual(readImport("1. Pack\n2. Drive").sections[0].items, [{ text: "Pack" }, { text: "Drive" }]);
  assert.equal(readImport(" \n "), null);
});

test("several names become headings in one list, or lists of their own", () => {
  const found = readImport("# Home\n## Kitchen\nWipe the table\n## Bath\nTowels\nSoap");
  assert.equal(found.title, "Home");
  assert.deepEqual(listsFrom(found, "Home")[0].items, [{ text: "Kitchen", head: true }, { text: "Wipe the table" }, { text: "Bath", head: true }, { text: "Towels" }, { text: "Soap" }]);
  assert.deepEqual(listsFrom(found, "Home", { apart: true }).map((one) => [one.title, one.items.length]), [["Kitchen", 1], ["Bath", 2]]);
  assert.deepEqual(listsFrom(readImport(Array.from({ length: 301 }, (_, n) => `Thing ${n}`).join("\n")), "Big").map((one) => [one.title, one.items.length]), [["Big", 300], ["Big 2", 1]]);
});

test("a table brings people, dates and what was done", () => {
  const found = readImport("List Name,Title,Due Date,Status\nHome,\"Pay, rent\",13/01/2027,Completed\nWork,Call,02/01/2027,");
  assert.deepEqual(found.sections, [{ name: "Home", items: [{ text: "Pay, rent", due: "2027-01-13", done: true }] }, { name: "Work", items: [{ text: "Call", due: "2027-01-02" }] }]);
  assert.equal(readImport("Task\tDue\nA\t3/4/2027", { monthFirst: true }).sections[0].items[0].due, "2027-03-04");
  assert.equal(dayInCell("46391", false), "2027-01-04");
  assert.equal(dayInCell("24.12.2026", true), "2026-12-24");
  assert.equal(dayInCell("31/02/2027", false), undefined);
});

test("the Excel file Planner makes comes in with buckets, people, dates and checklist items", async () => {
  const sheets = await readWorkbook(readFileSync(new URL("./fixtures/planner-export.xlsx", import.meta.url)));
  const found = readImport(sheets);
  assert.equal(found.title, "Onboarding Lina");
  assert.equal(found.planner, true);
  assert.deepEqual(found.sections[0], { name: "Before day 1", items: [
    { text: "Order the laptop & bag", person: "Maya Ali, Tom Berg", due: "2027-01-05", checks: [{ text: "Ask IT" }, { text: "Check the address" }] },
    { text: "Create the account", due: "2026-12-20", done: true },
  ] });
  assert.deepEqual(listsFrom(found, found.title, { done: false })[0].items.map((item) => item.text), ["Before day 1", "Order the laptop & bag", "Order the laptop & bag: Ask IT", "Order the laptop & bag: Check the address", "Day 1", "Walk through the office"]);
  // The same file from a Planner in a language whose heads we do not know.
  sheets[0][0] = sheets[0][0].map((_, index) => `頭${index}`);
  assert.deepEqual(readImport(sheets).sections.map((section) => section.name), ["Before day 1", "Day 1"]);
  await assert.rejects(readWorkbook(new Uint8Array(40)), /NOT_A_WORKBOOK/);
});

test("an item keeps its repeat only with a date to count from", () => {
  assert.deepEqual(addChanges([{ text: "A", every: "week" }, { text: "B", head: true }], 4, () => "aaaaaaaa1"), [{ do: "add", id: "aaaaaaaa1", place: 5, text: "A" }, { do: "add", id: "aaaaaaaa1", place: 6, text: "B", head: true }]);
});

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("fourteen languages say the same things, with the same places to fill in", () => {
  assert.equal(Object.keys(LIST_WORDS_BY_LANG).length, 14);
  assert.deepEqual(Object.keys(LIST_LANGUAGE_NAMES), Object.keys(LIST_WORDS_BY_LANG));
  const slots = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join();
  const en = LIST_WORDS_BY_LANG.en;
  for (const [lang, words] of Object.entries(LIST_WORDS_BY_LANG)) {
    assert.deepEqual(Object.keys(words).sort(), Object.keys(en).sort(), lang);
    for (const key of Object.keys(en)) { assert.ok(words[key].trim(), `${lang}.${key}`); assert.equal(slots(words[key]), slots(en[key]), `${lang}.${key}`); }
    assert.ok(words.metaDescription.length <= 160, lang);
  }
  for (const key of read("../lib/shared-list-words/en.d.mts").matchAll(/^ {2}(\w+): string;/gm)) assert.ok(en[key[1]], key[1]);
});

test("the page answers the same seven questions in every language, and its title fits a search result", () => {
  assert.deepEqual(Object.keys(LIST_QUESTIONS), Object.keys(LIST_WORDS_BY_LANG));
  for (const [lang, { title, all }] of Object.entries(LIST_QUESTIONS)) {
    assert.ok(title, lang);
    assert.equal(all.length, 7, lang);
    // The link an assistant is shown is the one the page reads, at that language's own address.
    const [, path, hash] = /zavqera\.com(\/[a-z/-]+)(#title=[^\s.。」]+)/.exec(all[4][1]) ?? [];
    assert.equal(path, sharedHomePath(lang), lang);
    assert.equal(listInLink(hash).items.length, 3, lang);
    assert.ok(listInLink(hash).title && LIST_WORDS_BY_LANG[lang].nameExample, lang);
    for (const [question, answer] of all) { assert.match(question, /[?？؟]$/, `${lang} ${question}`); assert.ok(answer.length > 5 && answer.length <= 230, `${lang} ${question} ${answer.length}`); }
    assert.ok(LIST_WORDS_BY_LANG[lang].metaTitle.length <= 60, lang);
  }
  assert.match(LIST_WORDS_BY_LANG.en.metaTitle, /shared shopping and grocery list, no sign-up/i);
});

test("a list written into a link is read back, and cleaned", () => {
  assert.deepEqual(listInLink("#title=Tacos&items=beef|lime|tortillas"), { title: "Tacos", items: ["beef", "lime", "tortillas"] });
  // Spaces the way different assistants write them, the plain query, and what a chat does to "|".
  assert.deepEqual(listInLink("#items=olive%20oil|sour+cream%7Cr%C3%B8mme")?.items, ["olive oil", "sour cream", "rømme"]);
  assert.deepEqual(listInLink("", "?utm_source=chatgpt.com&items=milk|eggs")?.items, ["milk", "eggs"]);
  assert.equal(listInLink("#items="), null);
  for (const nothing of ["", null, undefined, "#add=abcdefghjk23", "#items=%20|%20"]) assert.equal(listInLink(nothing, ""), null, String(nothing));
  assert.equal(listInLink(`#items=${Array(400).fill("a").join("|")}`).items.length, 300);
  assert.equal(listInLink(`#title=${"t".repeat(200)}&items=a\u202eb`).title.length, 90);
  const items = ["50% & more", "a#b", "crème brûlée", "x+y"];
  assert.deepEqual(listInLink(new URL(filledLink("/fr/shared-list", "Dîner & co", items)).hash), { title: "Dîner & co", items });
});

test("each language has an address for the front page, except English and Arabic at /shared-list", () => {
  assert.deepEqual([...SHARED_LANGUAGES, "ar", "en"].sort(), Object.keys(LIST_WORDS_BY_LANG).sort());
  assert.equal(sharedHomePath("pt"), "/pt/shared-list");
  for (const lang of ["en", "ar", "xx", "constructor"]) assert.equal(sharedHomePath(lang), "/shared-list");
  for (const lang of SHARED_LANGUAGES) assert.ok(COUNTED_ROUTES.includes(sharedHomePath(lang)), lang);
  assert.ok(PUBLIC_PAGES.some(({ source }) => source === `/:lang(${SHARED_LANGUAGES.join("|")})/shared-list`));
  for (const file of ["../app/sitemap.ts", "../lib/share-cards.ts"]) assert.match(read(file), /SHARED_LANGUAGES/);
});

test("the reader's own choice comes first, then the browser, then the language of the list", () => {
  assert.equal(listLanguage({ own: "ja", site: "nb", header: "de" }), "ja");
  assert.equal(listLanguage({ site: "nb", header: "pt-BR" }), "nb");
  assert.equal(listLanguage({ header: "zh-CN,pt-BR;q=0.8,en;q=0.5" }), "pt");
  assert.equal(listLanguage({ header: "nn-NO" }), "nb");
  assert.equal(listLanguage({ header: null, fallback: "tr" }), "tr");
  assert.equal(listLanguage({ own: "constructor", header: "zh" }), "en");
});

test("the pages about moving can be found, counted and shared, and cite Microsoft", () => {
  for (const lang of TODO_MOVE_LANGUAGES) {
    const W = TODO_MOVE_WORDS[lang];
    assert.ok(COUNTED_ROUTES.includes(todoMovePath(lang)), lang);
    assert.deepEqual([W.how.length, W.facts.length, W.questions.length], [3, 3, 3], lang);
    assert.ok(W.metaTitle.length <= 60 && W.metaDescription.length <= 160, lang);
    assert.match(W.trademark, /ZAVQERA/);
    assert.match(W.lead, /2027/);
  }
  for (const path of [PLANNER_SHARE_PATH, "/shared-list"]) {
    assert.ok(COUNTED_ROUTES.includes(path), path);
    for (const file of ["../app/sitemap.ts", "../lib/share-cards.ts", "../lib/llms-txt.mjs", "../app/tools/page.tsx"]) assert.ok(read(file).includes(path), `${file} ${path}`);
  }
  assert.ok(PLANNER_SHARE.metaTitle.length <= 60 && PLANNER_SHARE.metaDescription.length <= 160);
  for (const row of PLANNER_SHARE.rows) assert.equal(row.length, PLANNER_SHARE.columns.length);
  for (const url of [...TODO_MOVE_SOURCES, ...PLANNER_SHARE.sources.map(([, link]) => link)]) assert.match(url, /^https:\/\/support\.microsoft\.com\//);
});

test("a list's page stays out of search engines and stores, and its worker stays inside /l/", () => {
  const page = read("../app/l/[code]/page.tsx");
  assert.match(page, /robots: \{ index: false, follow: false \}, referrer: "no-referrer"/);
  assert.doesNotMatch(read("../app/sitemap.ts"), /\/l\//);
  assert.ok(!PUBLIC_PAGES.some(({ source }) => source.startsWith("/l/") || source === "/shared-list"));
  const worker = read("../public/l/sw.js");
  assert.match(worker, /request\.method !== "GET"\) return/);
  assert.doesNotMatch(worker, /api\/lists/);
});

test("a copy for a post stays out of search engines, names nobody and gives no way to its list", () => {
  assert.equal(copyLink("abcdefghijkm"), "https://zavqera.com/c/abcdefghijkm");
  assert.match(read("../app/c/[code]/page.tsx"), /robots = \{ index: false, follow: false \}/);
  assert.doesNotMatch(read("../app/sitemap.ts"), /\/c\//);
  const sql = read("../../../supabase/migrations/20261226200000_list_copies.sql");
  assert.ok(sql.includes("revoke all on private.list_copies from public, anon, authenticated;"));
  assert.ok(sql.includes("alter table private.list_copies enable row level security;"));
  const kept = sql.slice(sql.indexOf("select jsonb_agg("), sql.indexOf("into v_items"));
  assert.doesNotMatch(kept, /person|due|done|who/, "names, dates and ticks stay behind");
  const read_ = sql.slice(sql.indexOf("function public.read_list_copy"), sql.indexOf("function public.take_list_copy"));
  assert.doesNotMatch(read_, /list_code/);
});

test("the database refuses what the page would not send", () => {
  const sql = read("../../../supabase/migrations/20261225200000_shared_lists.sql");
  for (const table of ["shared_lists", "shared_items", "shared_list_keeps"]) {
    assert.match(sql, new RegExp(`create table if not exists private\\.${table}`));
    assert.ok(sql.includes(`alter table private.${table} enable row level security;`), table);
  }
  assert.match(sql, /revoke all on private\.shared_lists, private\.shared_items, private\.shared_list_keeps from public, anon, authenticated/);
  assert.match(sql, /then 90 else 255 end/);
  assert.match(sql, />= 300/);
  for (const name of ["keep_shared_lists(text[])", "leave_shared_list(text)", "my_shared_lists()"]) assert.ok(sql.includes(`revoke all on function public.${name} from public, anon;`), name);
});

test("a real export of the older Planner comes in", async () => {
  // The test data of the plannr package (MIT, Copyright (c) 2020 Justin Singh-Mohudpur), as Planner wrote it.
  const found = readImport(await readWorkbook(readFileSync(new URL("./fixtures/planner-classic-plannr.xlsx", import.meta.url))));
  assert.equal(found.title, "Test Plan");
  assert.equal(found.sections.length, 32);
  assert.deepEqual(found.sections[3], { name: "Bucket 4", items: [{ text: "Task 4", person: "Other Person 2", due: "2020-10-04" }] });
});

test("Planner in Teams: names win over numbers, and the finished checklist items are known", () => {
  const [bucket, person] = ["AbCdEfGhIjKlMnOpQrStUvWxYz01", "0f8fad5b-d9cb-469f-a165-70867728950e"];
  const head = ["Task ID", "Task Name", "Bucket", "Status", "Priority", "Assigned To", "Due date", "Completed Checklist Items", "Checklist Items"];
  const row = (group, who) => ["ZzCdEfGhIjKlMnOpQrStUvWxYz01", "Order the laptop", group, "Not started", "Medium", who, "46391", "Ask IT", "Ask IT;Check the address"];
  const plan = [["Plan ID", "Plan name", "Date of export"], ["QqCdEfGhIjKlMnOpQrStUvWxYz01", "Onboarding", "46391"]];
  const buckets = [["Bucket ID", "Bucket Name"], [bucket, "Before day 1"]];
  const full = readImport([plan, buckets, [head, row(bucket, person)], [head, row("Before day 1", "Maya Ali")]]);
  assert.equal(full.title, "Onboarding");
  assert.deepEqual(full.sections, [{ name: "", items: [{ text: "Order the laptop", person: "Maya Ali", due: "2027-01-04", checks: [{ text: "Ask IT", done: true }, { text: "Check the address" }] }] }]);
  // Without the sheet that holds the names, the buckets are still named and nobody is called by a number.
  const second = [...row("Zz".repeat(14), person)];
  const lean = readImport([plan, buckets, [head, row(bucket, person), second]]);
  assert.deepEqual(lean.sections.map((section) => section.name), ["Before day 1", ""]);
  assert.equal(lean.sections[0].items[0].person, undefined);
  assert.deepEqual(listsFrom(full, "Onboarding", { done: false })[0].items.map((item) => item.text), ["Order the laptop", "Order the laptop: Check the address"]);
});

test("an item with a date becomes a calendar entry with a reminder", () => {
  const file = itemCalendar({ id: "aaaaaaaa2", place: 1, text: "Rent, flat; 2", every: "month", due: "2027-01-31" }, { title: "Home", code: "abcdefghijkm", now: new Date(NOW) });
  assert.match(file, /DTSTART;VALUE=DATE:20270131\r\nDTEND;VALUE=DATE:20270201\r\nRRULE:FREQ=MONTHLY;BYMONTHDAY=28,29,30,31;BYSETPOS=-1\r\nSUMMARY:Rent\\, flat\\; 2\r\n/);
  assert.match(file, /TRIGGER:PT9H/);
  assert.equal(itemCalendar({ id: "a", place: 1, text: "No date" }, { title: "Home", code: "abcdefghijkm" }), null);
  assert.equal(itemCalendar(undefined, { title: "Home", code: "abcdefghijkm" }), null);
});

test("a shopper who says no to the name is not asked again at the next tick", () => {
  const view = read("../components/shared-list-view.tsx");
  assert.match(view, /if \(done && !name && !nameless\) setAsking/);
  assert.match(view, /if \(!who\) \{ setNameless\(true\); return; \}/);
});

test("a second person on a list is counted once, and the maker never", () => {
  assert.ok(COUNTED_ROUTES.includes("/shared-list/joined"));
  const view = readFileSync(new URL("../components/shared-list-view.tsx", import.meta.url), "utf8");
  const client = readFileSync(new URL("../components/shared-list-client.ts", import.meta.url), "utf8");
  // Making a list writes it down without the mark, before its page is opened.
  assert.match(client, /rememberLists\(\[\{ code: made\.code, title: made\.title \?\? title \}\]\)/);
  // Only a list this browser did not know gets the mark, and the first change takes it away.
  assert.match(view, /known \? \{\} : \{ guest: true \}/);
  assert.match(view, /if \(mine\?\.guest\) \{\s*rememberLists\(\[\{ \.\.\.mine, guest: undefined \}\]\);\s*countMoment\(`\$\{SHARED_PATH\}\/joined`\);/);
});

test("whoever presses Keep with an empty box is told what is missing", () => {
  assert.equal(codeInText(""), null);
  assert.equal(codeInText("https://zavqera.com/"), null);
  assert.equal(codeInText("https://zavqera.com/l/r76ui2a7p2rt"), "r76ui2a7p2rt");
  const page = read("../components/shared-list-account.tsx");
  assert.match(page, /if \(code === null\) \{ setError\("accountNoLink"\); return; \}/);
  // The box is rarely needed, so it is closed, and the page says that lists are kept by themselves.
  assert.match(page, /<details className="sl-all">\s*<summary>\{W\.accountMissing\}/);
  assert.match(page, /\{W\.accountSaved\}/);
  // The way to the link names the button as it stands on the list.
  for (const words of Object.values(LIST_WORDS_BY_LANG)) assert.ok(words.accountHint.includes("{copy}"));
});
