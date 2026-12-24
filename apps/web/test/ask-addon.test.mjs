import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import vm from "node:vm";
import { ASK_ADDON, ASK_VIAS, ASK_WORDS } from "../lib/ask.mjs";

// One-tap Answers: the Gmail add-on in apps/ask-addon.
const source = (file) => readFileSync(new URL(`../../ask-addon/src/${file}`, import.meta.url), "utf8");
const block = createRequire(import.meta.url)("../../ask-addon/src/Block.js");
const manifest = JSON.parse(source("appsscript.json"));

test("the add-on can't read mail and talks to zavqera.com only", () => {
  assert.deepEqual(manifest.oauthScopes, ["https://www.googleapis.com/auth/gmail.addons.execute", "https://www.googleapis.com/auth/gmail.addons.current.action.compose", "https://www.googleapis.com/auth/script.external_request"]);
  assert.deepEqual(manifest.urlFetchWhitelist, ["https://zavqera.com/"]);
  assert.equal(manifest.addOns.gmail.composeTrigger.draftAccess, "NONE");
  assert.doesNotMatch(source("Code.js"), /getMessage|GmailApp\.(?!createDraft|setCurrentMessageAccessToken)|sendEmail|DriveApp|console\.|Logger\.|getActiveUser/);
});

test("the block carries the request, the three answers and nothing that runs", () => {
  const html = block.html({ what: "Send <b>it</b> & \"sign\"", due: "2026-12-30", proof: "<img src=x>" }, "https://zavqera.com/ask/abcdefghjkmn");
  assert.match(html, /Send &lt;b&gt;it&lt;\/b&gt; &amp; &quot;sign&quot;/);
  assert.doesNotMatch(html, /<img|<script|<b>/);
  for (const state of ["done", "doing", "cannot"]) assert.ok(html.includes(`href="https://zavqera.com/ask/abcdefghjkmn#${state}"`), state);
  assert.match(html, /By 30 Dec 2026/);
  assert.equal(block.day(Date.UTC(2026, 11, 30)), "2026-12-30");
  assert.equal(block.day(undefined), "");
});

// A stand-in for Google: every builder answers any call and remembers it.
function google(reply) {
  const calls = [];
  const builder = (name) => new Proxy({}, { get: (_, key) => (key === "then" ? undefined : (...args) => { calls.push([name, key, ...args]); return builder(key.toString().startsWith("new") ? key : name); }) });
  const kept = {};
  const sent = [];
  const answer = (request) => { const body = JSON.parse(request.payload); sent.push(body); return { getContentText: () => JSON.stringify(reply(body)) }; };
  const context = {
    AskBlock: block,
    CardService: new Proxy({}, { get: (_, key) => (/^[A-Z]/.test(key) ? new Proxy({}, { get: (__, value) => value }) : (...args) => { calls.push(["CardService", key, ...args]); return builder(key); }) }),
    PropertiesService: { getUserProperties: () => ({ getProperty: (key) => kept[key] ?? null, setProperty: (key, value) => { kept[key] = value; } }) },
    UrlFetchApp: { fetch: (_, request) => answer(request), fetchAll: (requests) => requests.map(answer) },
    GmailApp: { setCurrentMessageAccessToken: (token) => { calls.push(["token", token]); }, createDraft: (...args) => { calls.push(["draft", ...args]); return {}; } },
  };
  vm.createContext(context);
  vm.runInContext(source("Code.js"), context);
  return { context, calls, kept, sent };
}
const form = (values) => ({ commonEventObject: { formInputs: { ...Object.fromEntries(Object.entries(values).map(([key, value]) => [key, { stringInputs: { value: [value] } }])), due: { dateInput: { msSinceEpoch: Date.UTC(2026, 11, 30) } } } } });
const MADE = { code: "abcdefghjkmn", secret: "a".repeat(64), link: "https://zavqera.com/ask/abcdefghjkmn" };

test("a request goes into the open draft and is remembered for the answer", () => {
  const { context, calls, kept, sent } = google((body) => (body.action === "make" ? MADE : { ask: { state: "done", note: "Receipt 4471" } }));
  context.insertAsk(form({ what: "Send me  the lease", asker: "Sara", proof: "" }));
  assert.deepEqual(sent[0], { action: "make", via: "gmail", what: "Send me the lease", asker: "Sara", proof: "", due: "2026-12-30" });
  assert.ok(ASK_VIAS.includes(sent[0].via));
  assert.ok(calls.some(([, name, html]) => name === "addUpdateContent" && html.includes("#doing")));
  assert.equal(kept.name, "Sara");
  assert.equal(JSON.parse(kept.asks)[0].code, MADE.code);
  context.onHome();
  assert.ok(calls.some(([, name, text]) => name === "setBottomLabel" && text === "Done: Receipt 4471"));
  const before = sent.length;
  assert.throws(() => context.draftAsk(form({ what: "Again", asker: "Sara" })), /Press Compose/);
  assert.equal(sent.length, before);
  context.draftAsk({ ...form({ what: "Again", asker: "Sara" }), gmail: { accessToken: "t" } });
  assert.ok(calls.some(([name, to, subject]) => name === "draft" && to === "" && subject === "Again"));
  context.deleteAsk({ commonEventObject: { parameters: { code: MADE.code } } });
  assert.equal(sent.at(-1).action, "delete");
  assert.deepEqual(JSON.parse(kept.asks), []);
});

test("nothing is written when the request is refused, and twenty requests fit in one property", () => {
  const { context, calls, kept } = google(() => ({ error: "LINK" }));
  context.insertAsk(form({ what: "Go to x.com", asker: "Sara" }));
  context.insertAsk(form({ what: "", asker: "Sara" }));
  assert.ok(!calls.some(([, name]) => name === "addUpdateContent"));
  assert.ok(calls.some(([, name, text]) => name === "setText" && text === ASK_WORDS.errorLink));
  assert.equal(kept.asks, undefined);
  context.save_(Array.from({ length: 30 }, () => ({ ...MADE, what: "ص".repeat(200) })));
  assert.equal(JSON.parse(kept.asks).length, 20);
  assert.ok(Buffer.byteLength(kept.asks) < 9000);
});

test("every function the manifest and the buttons name exists", () => {
  const code = source("Code.js");
  const names = [manifest.addOns.common.homepageTrigger.runFunction, manifest.addOns.gmail.composeTrigger.selectActions[0].runFunction, "insertAsk", "draftAsk", ...[...code.matchAll(/setFunctionName\('(\w+)'\)/g)].map((match) => match[1])];
  for (const name of names) assert.match(code, new RegExp(`\\nfunction ${name}\\(`), name);
});

test("one name everywhere, and the privacy notice covers every permission", () => {
  assert.equal(manifest.addOns.common.name, ASK_ADDON.name);
  const notice = readFileSync(new URL("../app/privacy/page.tsx", import.meta.url), "utf8");
  assert.ok(notice.includes(`${ASK_ADDON.name}, the add-on for Gmail`) && notice.includes('id="one-tap-answers"'));
  for (const scope of manifest.oauthScopes) assert.ok(notice.includes(scope.split("/").pop()), scope);
  assert.ok(source("Code.js").includes(`https://zavqera.com${ASK_ADDON.privacy}`));
});
