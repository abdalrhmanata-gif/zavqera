import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import test from "node:test";
import vm from "node:vm";
import { SHARED_LANGUAGES, SHARED_LIMITS, SHARED_PATH, listInLink } from "../lib/shared-list.mjs";
import { readImport } from "../lib/shared-list-import.mjs";
import { normaliseLinkSource } from "../lib/metrics-routes.mjs";
import { TODO_MOVE_LANGUAGES, TODO_MOVE_WORDS } from "../lib/todo-move/index.mjs";
import { TODO_MOVER_STORES, TODO_MOVER_WORDS } from "../lib/todo-move/extension.mjs";

// The extension that takes a list out of Microsoft To Do (apps/todo-mover) and
// the shared list page agree on the link, and it asks for as little as it says.

const src = fileURLToPath(new URL("../../todo-mover/src/", import.meta.url));
const read = (path) => readFileSync(src + path, "utf8");
const sandbox = { setTimeout, getComputedStyle: () => ({ overflowY: "visible" }) };
vm.runInNewContext(read("reader.js"), sandbox);
const { readList, linkFor, textFor, fileName } = sandbox.toDoReader;

const node = (text) => ({ textContent: text });
/** A To Do page as far as the reader looks at it. */
function page({ title = "Groceries", rows, count }) {
  const items = rows.map(([text, done]) => ({
    querySelector: (what) => (what === ".taskItem-title" ? node(text) : what.startsWith(".titleColumnCell") ? null : { getAttribute: () => String(Boolean(done)) }),
  }));
  const one = { ".listTitle": title && node(title), ".listItem-container.active .listItem-count": count === undefined ? null : node(String(count)) };
  return { querySelector: (what) => one[what] ?? null, querySelectorAll: () => items };
}

test("the list in the link is the list that was open", async () => {
  const list = await readList(page({ title: " Tacos &\n more ", rows: [["Beef #1"], ["Salt & lime"], ["a|b"], ["Old", true], ["  "], ["قهوة"]], count: 4 }), 0);
  assert.equal(list.missing, 0);
  const url = new URL(linkFor(list, SHARED_PATH));
  assert.deepEqual(listInLink(url.hash, url.search), { title: "Tacos & more", items: ["Beef #1", "Salt & lime", "a/b", "قهوة"] });
  assert.equal(normaliseLinkSource(url.searchParams.get("utm_source")), "utm.todo-mover");
  assert.equal(url.search.includes("Tacos"), false);
  assert.equal(textFor(list).split("\n").length, 5);
});

test("a list that was not read whole says so, and a long one is cut where the page cuts it", async () => {
  assert.equal((await readList(page({ rows: [["Milk"]], count: 3 }), 0)).missing, 2);
  const long = await readList(page({ rows: Array.from({ length: SHARED_LIMITS.items + 7 }, (_, at) => [`Item ${at} ${"x".repeat(400)}`]) }), 0);
  assert.equal(long.items.length, SHARED_LIMITS.items);
  assert.equal(long.more, 7);
  assert.equal([...long.items[0]].length, SHARED_LIMITS.text);
  assert.equal(await readList(page({ title: "", rows: [["Milk"]] }), 0), null);
});

test("a file name holds no sign a computer refuses", () => {
  assert.equal(fileName("a/b: c?"), "a b c.txt");
  assert.equal(fileName("???"), "list.txt");
});

test("it asks for no permission, runs on To Do only, and speaks the languages of the page it opens", () => {
  const manifest = JSON.parse(read("manifest.json"));
  assert.equal(manifest.permissions, undefined);
  assert.equal(manifest.host_permissions, undefined);
  assert.deepEqual(manifest.content_scripts.map((one) => one.matches), [["https://to-do.live.com/*", "https://to-do.office.com/*"]]);
  const paths = readdirSync(`${src}_locales`).map((lang) => JSON.parse(read(`_locales/${lang}/messages.json`)).path.message);
  assert.deepEqual(new Set(paths), new Set([SHARED_PATH, ...SHARED_LANGUAGES.map((lang) => `/${lang}${SHARED_PATH}`)]));
  assert.doesNotMatch(read("panel.js") + read("reader.js"), /innerHTML|fetch\(|XMLHttpRequest|eval\(/);
});

test("a To Do list printed to a PDF is read without the browser's own lines", () => {
  const sheet = (time, names, page) => [`${time} Family groceries - To Do`, ...names, `https://to-do.live.com/tasks/l-abc ${page}`].join("\n");
  const found = readImport(`${sheet("30.12.2026, 09:58", ["Family groceries", "Milk", "Eggs 6/2"], "1/2")}\n${sheet("12/30/26, 9:58 AM", ["Bread"], "2/2")}`);
  assert.equal(found.title, "Family groceries");
  assert.deepEqual(found.sections[0].items.map((item) => item.text), ["Milk", "Eggs 6/2", "Bread"]);
  // Without To Do's address it is somebody's own text.
  assert.equal(readImport("Reply to Ann - To Do\nMilk").sections[0].items.length, 2);
});

test("the page says where to get it, in each of its languages, and only in a store that has it", () => {
  assert.deepEqual(Object.keys(TODO_MOVER_WORDS), TODO_MOVE_LANGUAGES);
  for (const words of Object.values(TODO_MOVER_WORDS)) {
    for (const one of [words.title, words.text, words.edge, words.chrome]) assert.ok(one.length > 5);
    assert.match(words.text, /Shared List Mover/);
    assert.match(words.edge, /Edge/);
    assert.match(words.chrome, /Chrome/);
  }
  for (const url of Object.values(TODO_MOVER_STORES)) if (url) assert.match(url, /^https:\/\/(microsoftedge\.microsoft\.com\/addons|chromewebstore\.google\.com)\/detail\//);
});

test("every language says what the moving tools leave behind, and when we looked", () => {
  for (const lang of TODO_MOVE_LANGUAGES) {
    assert.ok(TODO_MOVE_WORDS[lang].moversTitle, lang);
    assert.match(TODO_MOVE_WORDS[lang].movers, /2026/, lang);
  }
});
