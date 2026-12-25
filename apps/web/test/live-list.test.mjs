import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LIST_ERRORS, LIST_NAME_MAX, LIST_NOTE_MAX, LIST_PATH, LIST_TITLE_MAX, LIST_VIAS, LIST_WORDS as W, isListCode, listLink, listSource, parseLiveList } from "../lib/live-list.mjs";
import { COUNTED_ROUTES, normaliseLinkSource, normaliseRoute } from "../lib/metrics-routes.mjs";
import { CHECKLIST_LANGUAGES, checklistMission, checklistsIn } from "../lib/checklists.mjs";
import { PASTE_MAX_STEPS, PASTE_MIN_STEPS, PASTE_STEP_MAX_LENGTH, parseTypedList, pastedName } from "../lib/pasted-plan.mjs";
import { umamiPageFor } from "../lib/umami.mjs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const migration = read("../../../supabase/migrations/20261224210000_live_lists.sql");

test("the page and the database agree on lengths", () => {
  assert.ok(migration.includes(`char_length(who) between 1 and ${LIST_NAME_MAX}`));
  assert.ok(migration.includes(`char_length(note) between 1 and ${LIST_NOTE_MAX}`));
  assert.ok(migration.includes(`char_length(v_who) > ${LIST_NAME_MAX} or char_length(v_note) > ${LIST_NOTE_MAX}`));
  for (const via of LIST_VIAS) assert.match(via, /^[a-z]{1,20}$/, "plan_links takes only such a source");
});

test("the ticks are closed and only two functions are open", () => {
  assert.match(migration, /revoke all on private\.plan_ticks from public, anon, authenticated/);
  assert.equal((migration.match(/^grant execute/gm) ?? []).length, 2);
  assert.equal((migration.match(/^revoke all on function/gm) ?? []).length, 2);
  assert.match(migration, /references private\.plan_links\(code\) on delete cascade/, "ticks go with their list");
  assert.doesNotMatch(migration, /\b(drop|truncate|alter)\b/i);
});

test("a list's own address is never counted, indexed or passed on", () => {
  for (const path of ["", "/opened", "/made", "/ticked"]) assert.ok(COUNTED_ROUTES.includes(LIST_PATH + path));
  assert.equal(normaliseRoute("/p/abcdefghjk23"), "other");
  assert.equal(umamiPageFor("/p/abcdefghjk23"), null);
  for (const via of LIST_VIAS) assert.equal(normaliseLinkSource(via), null, "our own pages are not a source of visits");
  const page = read("../app/p/[code]/page.tsx");
  assert.match(page, /robots: \{ index: false, follow: false \}, referrer: "no-referrer"/);
  assert.match(page, /force-dynamic/);
});

test("the address that makes and ticks lists reads no cookie", () => {
  const route = read("../app/api/live/route.ts");
  assert.doesNotMatch(route, /cookies\(|headers\.get|createSupabaseServerClient/);
  assert.match(route, /"Cache-Control": "no-store"/);
});

test("what the database returned is checked before it is shown", () => {
  assert.equal(listLink("abcdefghjk23"), "https://zavqera.com/p/abcdefghjk23");
  assert.ok(isListCode("abcdefghjk23") && !isListCode("ABCDEFGHJK23") && !isListCode(null));
  assert.equal(parseLiveList(null), null);
  assert.equal(parseLiveList({ error: "LINK" }), null);
  assert.equal(parseLiveList({ title: "A", steps: ["One"] }), null);
  assert.equal(parseLiveList({ title: "A", steps: ["One", 2] }), null, "a dropped step would move the ticks");
  assert.deepEqual(parseLiveList({ title: "A", steps: ["One", "Two"], source: "chatgpt", ticks: [{ step: 2, who: "Sara", note: "", at: "2026-12-24T20:00:00Z" }, { step: 3 }, null] }), {
    title: "A", steps: ["One", "Two"], source: "chatgpt", ticks: [{ step: 2, who: "Sara", note: null, at: "2026-12-24T20:00:00Z" }],
  });
  for (const code of ["INVALID", "TOO_LONG", "LINK", "BUSY", "UNAVAILABLE", "NOT_FOUND"]) assert.ok(LIST_ERRORS[code]);
  assert.ok(W.metaTitle.length <= 50 && W.metaDescription.length <= 160);
});

test("our own tries are kept apart from other people's lists", () => {
  assert.equal(listSource("ZAVQERA test: new wording", "chatgpt"), "test");
  assert.equal(listSource(" zavqera TEST", "web"), "test");
  for (const title of ["Test the smoke alarms", "ZAVQERA testing plan", "My ZAVQERA test"]) assert.equal(listSource(title, "claude"), "claude", title);
  assert.match(read("../lib/mcp/data.ts"), /p_source: listSource\(/);
  assert.match(read("../app/api/live/route.ts"), /p_source: listSource\(/);
  assert.match(read("../app/p/[code]/page.tsx"), /list\.source !== TEST_SOURCE && <CountView/);
});

test("a box with one step on each line loses none of them", () => {
  const typed = parseTypedList("1. Clean the kitchen\n2. Read the meters\n- Hand back the keys\nTake photos of every room");
  assert.deepEqual(typed.steps, ["Clean the kitchen", "Read the meters", "Hand back the keys", "Take photos of every room"]);
  assert.deepEqual(parseTypedList("Shopping:\nMilk\nBread").steps, ["Milk", "Bread"]);
  assert.deepEqual(parseTypedList("Sure! Here is a plan:\n\n1. One thing\n2. Two things\n\nGood luck with it.").steps, ["One thing", "Two things"], "a paste is still read as a paste");
  assert.equal(parseTypedList("Only one"), null);
  assert.equal(parseTypedList(Array.from({ length: 30 }, (_, index) => `Do thing ${index}`).join("\n")).dropped, 5);
});

test("a pasted list brings its own name, and nothing else is taken for one", () => {
  // As ChatGPT's "Copy checklist to share" gave it on 25 Dec 2026.
  const copied = "🏕️ CAMPING WEEKEND CHECKLIST\n\n☐ Book the campsite\n☐ Check the weather forecast\n☐ Agree on departure time";
  assert.equal(pastedName(copied), "🏕️ CAMPING WEEKEND CHECKLIST");
  assert.deepEqual(parseTypedList(copied).steps, ["Book the campsite", "Check the weather forecast", "Agree on departure time"]);
  assert.equal(pastedName("# Moving day\n- Pack the kitchen\n- Call the van"), "Moving day");
  for (const text of ["Milk\nBread\nEggs", "- Milk\n- Bread", "Sure, here you go\n- Milk\n- Bread", "I made this for you.\n- Milk\n- Bread", "", "Only one"]) assert.equal(pastedName(text), "", text);
  assert.match(read("../components/live-list-form.tsx"), /if \(title\.trim\(\) \|\| steps\.trim\(\)\) return;/, "a name somebody wrote stays");
});

test("every ready-made checklist fits into a live list as it is", () => {
  for (const lang of CHECKLIST_LANGUAGES) for (const checklist of checklistsIn(lang)) {
    const { name, actions } = checklistMission(checklist);
    assert.ok(name.length <= LIST_TITLE_MAX, checklist.slug);
    assert.ok(actions.length >= PASTE_MIN_STEPS && actions.length <= PASTE_MAX_STEPS && actions.every((step) => step.length <= PASTE_STEP_MAX_LENGTH), checklist.slug);
  }
});

test("every word is there in all five other languages, with its places", () => {
  for (const lang of ["ar", "de", "es", "fr", "nb"]) {
    const table = read(`../lib/i18n-tables/${lang}.ts`);
    for (const word of [...Object.values(W), "Shared checklist"]) {
      const key = `${JSON.stringify(word)}:`;
      const at = table.indexOf(key);
      assert.ok(at >= 0, `${lang}: ${word}`);
      const line = table.slice(at + key.length, table.indexOf("\n", at));
      for (const place of word.match(/\{\w+\}/g) ?? []) assert.ok(line.includes(place), `${lang}: ${word} ${place}`);
    }
  }
});
