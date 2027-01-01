import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ASK_KINDS, askAnswerText, askCodeInText, askKind, askLink, askStateWord } from "../lib/ask.mjs";
import { callTool, needsAccount } from "../lib/mcp/tools.mjs";

const TODAY = "2026-12-31";
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

/** Requests in memory, with the contract of lib/mcp/asks.ts. */
function fakeAsks(answer = {}) {
  const made = [];
  return {
    made,
    async create(ask) {
      if (answer.error && made.length >= (answer.after ?? 0)) return { error: answer.error };
      made.push({ ...ask, state: "waiting", note: null, answeredAt: null });
      return { code: `abcdefghjk${20 + made.length}`.replace(/[01]/g, "9") };
    },
    async read(code) { return answer[code] ?? null; },
  };
}
const run = (asks, name, args) => callTool(name, args, { api: { asks }, origin: "https://zavqera.com", today: TODAY });

test("each person who is asked gets a link of their own, and nobody's name is stored", async () => {
  const asks = fakeAsks();
  const result = await run(asks, "ask_people", { from_name: "Sara", question: "Can you come on  Saturday?", answer_type: "yes_no", people: ["Ali", "Mona", "Per"], due: "2027-01-02" });
  assert.equal(result.isError, undefined, result.content[0].text);
  const { requests } = result.structuredContent;
  assert.deepEqual(requests.map((one) => one.person), ["Ali", "Mona", "Per"]);
  assert.equal(new Set(requests.map((one) => one.link)).size, 3);
  assert.ok(requests.every((one) => /^https:\/\/zavqera\.com\/ask\/[a-z2-9]{12}\?k=yn$/.test(one.link)), requests[0].link);
  assert.match(result.content[0].text, /Nothing was sent/);
  assert.doesNotMatch(JSON.stringify(asks.made), /Ali|Mona|Per/);
  assert.equal(asks.made[0].what, "Can you come on Saturday?");
});

test("without names one link is made, and it is a task unless told otherwise", async () => {
  const result = await run(fakeAsks(), "ask_people", { from_name: "Sara", question: "Send me the signed lease", proof: "the lease as a PDF" });
  assert.equal(result.structuredContent.requests.length, 1);
  assert.equal(result.structuredContent.requests[0].person, undefined);
  assert.match(result.structuredContent.requests[0].link, /\?k=t$/);
});

test("what can't be asked is refused with a reason", async () => {
  const good = { from_name: "Sara", question: "Can you come?" };
  for (const [change, reason] of [
    [{ people: Array.from({ length: 11 }, (_, index) => `P${index}`) }, /at most 10/],
    [{ people: [] }, /list of first names/],
    [{ due: "2026-12-30" }, /today or later/],
    [{ due: "2027-02-30" }, /real date/],
    [{ answer_type: "maybe" }, /yes_no/],
    [{ question: " " }, /empty/],
  ]) {
    const result = await run(fakeAsks(), "ask_people", { ...good, ...change });
    assert.ok(result.isError, JSON.stringify(change));
    assert.match(result.content[0].text, reason);
  }
  assert.match((await run(fakeAsks({ error: "LINK" }), "ask_people", good)).content[0].text, /web address/);
  assert.match((await run(fakeAsks({ error: "BUSY" }), "ask_people", good)).content[0].text, /few minutes/);
  const some = await run(fakeAsks({ error: "BUSY", after: 1 }), "ask_people", { ...good, people: ["A", "B"] });
  assert.equal(some.structuredContent.requests.length, 1);
  assert.match(some.content[0].text, /1 more could not be made/);
});

test("the answers are read in the words the buttons had", async () => {
  const ask = (state, note = null) => ({ asker: "Sara", what: "Can you come?", proof: null, due: null, state, note, answeredAt: state === "waiting" ? null : "2026-12-31T12:00:00Z" });
  const asks = fakeAsks({ abcdefghjk22: ask("done", "At 10"), abcdefghjk23: ask("cannot"), abcdefghjk24: ask("waiting") });
  const link = (code) => askLink(code, undefined, "yes_no");
  const result = await run(asks, "get_answers", { links: [link("abcdefghjk22"), `${link("abcdefghjk23")}#watch`, link("abcdefghjk24"), link("abcdefghjk25")] });
  assert.deepEqual(result.structuredContent.answers.map((one) => one.answer).slice(0, 3), ["Yes", "No", "No answer yet"]);
  assert.equal(result.structuredContent.answered, 2);
  assert.equal(result.structuredContent.open, 1);
  assert.equal(result.structuredContent.answers[0].note, "At 10");
  assert.ok(result.structuredContent.answers[3].gone);
  assert.ok((await run(asks, "get_answers", { links: ["https://zavqera.com/l/abcdefghjk22"] })).isError);
});

test("the link says how to answer, and an old link still works", () => {
  for (const kind of ASK_KINDS) {
    const found = askCodeInText(askLink("abcdefghjk23", undefined, kind));
    assert.deepEqual(found, { code: "abcdefghjk23", kind });
  }
  assert.deepEqual(askCodeInText("https://zavqera.com/ask/abcdefghjk23"), { code: "abcdefghjk23", kind: null });
  assert.equal(askCodeInText("https://zavqera.com/ask/abc"), null);
  assert.equal(askKind(undefined), null);
  assert.equal(askKind(["yn"]), null);
  assert.equal(askStateWord("done"), "Done");
  assert.equal(askStateWord("done", "yes_no"), "Yes");
  assert.equal(askStateWord("doing", "text"), "On it");
  assert.match(askAnswerText({ state: "Yes", what: "Can you come?", note: null, code: "abcdefghjk23", kind: "yes_no" }), /\?k=yn#watch$/);
});

test("asking needs no account, and the key that deletes a request never reaches the assistant", () => {
  for (const name of ["ask_people", "get_answers"]) assert.equal(needsAccount({ method: "tools/call", params: { name } }), false);
  const data = read("../lib/mcp/asks.ts");
  assert.match(data, /p_via: "link"/);
  assert.doesNotMatch(data, /secret/);
});

test("whoever answered an assistant's request is shown the same way back", () => {
  const view = read("../components/ask-view.tsx");
  assert.match(view, /kind\s*\?\s*<a className="ask-second" href=\{CHATGPT_PLUGIN_URL\}/);
});
