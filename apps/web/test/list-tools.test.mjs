import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { LIST_INSTRUCTIONS, LIST_SERVER_INFO, LIST_TOOLS, callListTool, listToolDescriptors } from "../lib/mcp/list-tools.mjs";
import { handleMcpPayload } from "../lib/mcp/protocol.mjs";
import { callTool, needsAccount, toolDescriptors } from "../lib/mcp/tools.mjs";
import { CHATGPT_LISTS_URL } from "../lib/assistant-links.mjs";
import { COUNTED_ROUTES } from "../lib/metrics-routes.mjs";
import { applyChanges, parseSharedList, sentChanges } from "../lib/shared-list.mjs";
import { LIST_WORDS_BY_LANG } from "../lib/shared-list-words/index.mjs";

const ORIGIN = "https://zavqera.com";
const TODAY = "2026-12-26";
const CODE = "abcdefgh2345";
const LINK = `${ORIGIN}/l/${CODE}`;

/** Shared lists in memory, with the contract of lib/mcp/shared-lists.ts. */
function fakeLists() {
  const lists = new Map();
  const made = [];
  return {
    lists,
    made,
    async create({ title, items, lang }) {
      assert.ok(sentChanges(items), "the database takes these changes");
      assert.ok(items.every((change) => change.do === "add"));
      made.push({ title, items, lang });
      lists.set(CODE, applyChanges({ title, items: [], source: "chatgpt", lang }, items));
      return CODE;
    },
    async read(code) { return lists.has(code) ? parseSharedList(structuredClone(lists.get(code))) : null; },
    async change(code, changes) {
      if (!lists.has(code)) return null;
      lists.set(code, applyChanges(lists.get(code), changes));
      return lists.get(code);
    },
  };
}
const start = (lists = fakeLists()) => ({ lists, run: (name, args = {}) => callListTool(name, args, { api: { lists }, origin: ORIGIN, today: TODAY }) });
const rows = (lists) => lists.lists.get(CODE).items.map((item) => (item.head ? `# ${item.text}` : item.text));

const GROCERIES = {
  title: "Groceries",
  items: [
    { text: "- [ ] **2 limes**", section: "Produce" },
    { text: "Milk", section: "Dairy", for_person: "Anna" },
    { text: "Tomatoes", section: "produce" },
    { text: "Bin bags" },
    { text: "1.5 l juice", due: "2026-12-28", repeat: "week" },
  ],
};

test("a list is made with its items under headings, and one link comes back", async () => {
  const { lists, run } = start();
  const made = await run("create_shared_list", GROCERIES);
  assert.equal(made.isError, undefined, made.content[0].text);
  assert.equal(made.structuredContent.url, LINK);
  assert.equal(made.structuredContent.item_count, 5, "headings are not items");
  assert.deepEqual(rows(lists), ["Bin bags", "1.5 l juice", "# Produce", "2 limes", "Tomatoes", "# Dairy", "Milk"], "no section comes first; a section is one heading, however it is spelled");
  assert.match(made.content[0].text, /Whoever has the link can add, tick, change and remove items, without an account\./);
  assert.match(made.structuredContent.message, /^Groceries: our shared list\. .+ https:\/\/zavqera\.com\/l\/abcdefgh2345$/);
  assert.equal(lists.made[0].lang, "en");
});

test("the message to send comes in the list's language, and an unknown one is refused", async () => {
  const { run } = start();
  assert.match((await run("create_shared_list", { ...GROCERIES, title: "Einkauf $& Co", language: "de" })).structuredContent.message, /^Einkauf \$& Co: unsere gemeinsame Liste/);
  assert.match((await run("create_shared_list", { ...GROCERIES, language: "xx" })).content[0].text, /language must be one of: en, es/);
});

test("reading tells what is open, what is done and by whom, without ids", async () => {
  const { lists, run } = start();
  await run("create_shared_list", GROCERIES);
  const milk = lists.lists.get(CODE).items.find((item) => item.text === "Milk");
  milk.done = "2026-12-26T09:00:00Z";
  milk.who = "Ben";
  const { content, structuredContent } = await run("get_shared_list", { link: `Look: ${LINK}` });
  assert.deepEqual([structuredContent.open, structuredContent.done], [4, 1]);
  assert.deepEqual(structuredContent.items.at(-1), { text: "Milk", done: true, section: "Dairy", for_person: "Anna", done_by: "Ben" });
  assert.match(content[0].text, /- \[x\] Milk \(for Anna, by Ben\)/);
  assert.match(content[0].text, /- \[ \] 1\.5 l juice \(due 2026-12-28, repeats every week\)/);
  assert.ok(lists.lists.get(CODE).items.every((item) => !JSON.stringify(structuredContent).includes(item.id)), "no internal ids leave");
});

test("an added item goes to its section, before the first heading, or under a new heading", async () => {
  const { lists, run } = start();
  await run("create_shared_list", GROCERIES);
  const added = await run("add_to_shared_list", { link: CODE, items: [
    { text: "Onions", section: "PRODUCE" }, { text: "Garlic", section: "Produce" }, { text: "Foil" }, { text: "Butter", section: "Dairy" }, { text: "Rolls", section: "Bakery" }, { text: "milk", section: "Dairy" },
  ] });
  assert.deepEqual(rows(lists), ["Bin bags", "1.5 l juice", "Foil", "# Produce", "2 limes", "Tomatoes", "Onions", "Garlic", "# Dairy", "Milk", "Butter", "# Bakery", "Rolls"]);
  assert.deepEqual(added.structuredContent.already_on_list, ["milk"], "what is open is not added twice");
  assert.equal(added.structuredContent.added.length, 5);
  assert.equal((await run("add_to_shared_list", { link: LINK, items: [{ text: "Foil" }] })).structuredContent.added.length, 0);
});

test("a list whose first row is a heading takes an item above it, and a done item can be needed again", async () => {
  const { lists, run } = start();
  await run("create_shared_list", { title: "Shop", items: [{ text: "Milk", section: "Dairy" }] });
  await run("add_to_shared_list", { link: LINK, items: ["Foil", "Tape"] });
  assert.deepEqual(rows(lists), ["Foil", "Tape", "# Dairy", "Milk"]);
  await run("tick_shared_list", { link: LINK, items: ["milk"] });
  assert.deepEqual((await run("add_to_shared_list", { link: LINK, items: [{ text: "Milk", section: "Dairy" }] })).structuredContent.added, ["Milk"]);
});

test("ticking finds an item by its text, and says what it could not tell", async () => {
  const { run } = start();
  await run("create_shared_list", { title: "Shop", items: ["2 l milk", "Oat milk", "Limes", "Bread"] });
  const first = await run("tick_shared_list", { link: LINK, items: ["lime", "milk", "Butter"] });
  assert.deepEqual(first.structuredContent.ticked, ["Limes"]);
  assert.deepEqual(first.structuredContent.unclear, ["milk"]);
  assert.deepEqual(first.structuredContent.not_found, ["Butter"]);
  assert.match(first.content[0].text, /Open now: "2 l milk", "Oat milk", "Bread"/);
  assert.deepEqual((await run("tick_shared_list", { link: LINK, items: ["Limes"] })).structuredContent.already_done, ["Limes"]);
  assert.equal((await run("tick_shared_list", { link: LINK, items: ["Butter"] })).isError, true, "nothing done is not a success");
  await run("create_shared_list", { title: "Twice", items: [{ text: "Milk", section: "Mon" }, { text: "milk", section: "Tue" }] });
  assert.equal((await run("tick_shared_list", { link: LINK, items: ["Milk"] })).structuredContent.open, 0, "the same words twice are ticked together");
});

test("a repeating item that is ticked gets its next date", async () => {
  const { lists, run } = start();
  await run("create_shared_list", { title: "Home", items: [{ text: "Bins out", repeat: "week" }] });
  assert.equal(lists.lists.get(CODE).items[0].due, TODAY, "a repeat without a date starts today");
  await run("tick_shared_list", { link: LINK, items: ["bins"] });
  assert.equal(lists.lists.get(CODE).items[0].due, "2027-01-02");
  const after = await run("get_shared_list", { link: LINK });
  assert.equal(after.structuredContent.done, 1);
  assert.match(after.content[0].text, /- \[x\] Bins out \(repeats every week, back on 2027-01-02\)/);
});

test("bad input, a full list, a missing list and a database that is away each get an answer to act on", async () => {
  const { lists, run } = start();
  const refused = async (name, args, words) => {
    const answer = await run(name, args);
    assert.equal(answer.isError, true, JSON.stringify(args).slice(0, 90));
    assert.match(answer.content[0].text, words);
  };
  await refused("create_shared_list", {}, /title is required/);
  await refused("create_shared_list", { title: "A", items: [] }, /at least one item/);
  await refused("create_shared_list", { title: "A", items: [{ text: "  " }] }, /items\[0\]\.text/);
  await refused("create_shared_list", { title: "A", items: [{ text: "x", due: "2026-02-30" }] }, /real date/);
  await refused("create_shared_list", { title: "A", items: [{ text: "x", repeat: "hourly" }] }, /one of: day/);
  await refused("create_shared_list", { title: "A", items: [{ text: "x", for_person: "www.example.com" }] }, /must be a name/);
  await refused("create_shared_list", { title: "A", items: Array.from({ length: 201 }, (_, i) => `item ${i}`) }, /at most 200/);
  await refused("get_shared_list", { link: "https://zavqera.com/p/abcdefgh2345" }, /shared list, like/);
  await refused("get_shared_list", { link: LINK }, /No shared list opens/);
  await refused("tick_shared_list", { link: LINK, items: [5] }, /items is required/);
  const many = (from) => Array.from({ length: 150 }, (_, i) => `item ${from + i}`);
  await run("create_shared_list", { title: "Big", items: many(0) });
  await run("add_to_shared_list", { link: LINK, items: many(150) });
  await refused("add_to_shared_list", { link: LINK, items: ["one more"] }, /at most 300/);
  assert.equal(lists.lists.get(CODE).items.length, 300);
  lists.create = async () => null;
  await refused("create_shared_list", { title: "A", items: ["x"] }, /could not be made just now/);
  lists.read = async () => { throw new Error("connect ECONNREFUSED 10.0.0.1"); };
  await refused("get_shared_list", { link: LINK }, /^The list could not be reached just now\. Try again in a moment\.$/);
  assert.equal(await run("nope"), null);
});

test("the server on its own asks nobody to sign in; ZAVQERA's own server offers the same tools", async () => {
  const context = { listTools: listToolDescriptors, callTool: start().run, serverInfo: LIST_SERVER_INFO, instructions: LIST_INSTRUCTIONS };
  const hello = await handleMcpPayload({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }, context);
  assert.equal(hello.result.serverInfo.name, "zavqera-shared-list");
  const { result } = await handleMcpPayload({ jsonrpc: "2.0", id: 2, method: "tools/list" }, context);
  assert.deepEqual(result.tools.map((tool) => tool.name), ["create_shared_list", "get_shared_list", "add_to_shared_list", "tick_shared_list"]);
  for (const tool of result.tools) assert.deepEqual(tool.securitySchemes, [{ type: "noauth" }], tool.name);
  for (const tool of result.tools) {
    const inMain = toolDescriptors().find((other) => other.name === tool.name);
    assert.deepEqual([inMain.description, inMain.inputSchema, inMain.annotations], [tool.description, tool.inputSchema, tool.annotations]);
    assert.equal(inMain.securitySchemes.length, 2, "with an account it works the same");
    assert.equal(needsAccount({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: tool.name } }), false);
  }
  const lists = fakeLists();
  assert.equal((await callTool("create_shared_list", GROCERIES, { api: { lists }, origin: ORIGIN, today: TODAY })).structuredContent.url, LINK);
  assert.equal(LIST_TOOLS.length, 4);
  const route = readFileSync(new URL("../app/shared-list/mcp/route.ts", import.meta.url), "utf8");
  assert.doesNotMatch(route, /cookies\(|authorization|bearerToken/i, "it reads no token and no cookie");
});

test("the page for shared lists shows the way to our plugin in ChatGPT, in every language", () => {
  assert.match(CHATGPT_LISTS_URL, /^https:\/\/chatgpt\.com\/plugins\/plugin_asdk_app_\w+$/);
  assert.ok(COUNTED_ROUTES.includes("/shared-list/chatgpt"));
  for (const [lang, words] of Object.entries(LIST_WORDS_BY_LANG)) {
    assert.ok(words.chatgpt.includes("ChatGPT") && words.chatgpt.length <= 32, lang);
    assert.equal(words.chatgptText.match(/ChatGPT/g).length, 2, `${lang} says that it takes an account there`);
  }
});
