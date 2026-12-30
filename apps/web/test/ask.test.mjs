import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ASKER_MAX, ASK_ADDON, ASK_ERRORS, ASK_PATH, ASK_STATES, ASK_VIAS, ASK_WORDS as W, NOTE_MAX, PROOF_MAX, STATE_WORDS, WHAT_MAX, askAnswerText, askLink, askText, isAskCode, isAskDay, isAskSecret, parseAsk } from "../lib/ask.mjs";
import { COUNTED_ROUTES, normaliseLinkSource, normaliseRoute } from "../lib/metrics-routes.mjs";
import { umamiPageFor } from "../lib/umami.mjs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const migration = read("../../../supabase/migrations/20261224190000_asks.sql");

test("the page and the database agree on lengths, answers and origins", () => {
  for (const [column, max] of [["asker", ASKER_MAX], ["what", WHAT_MAX], ["proof", PROOF_MAX], ["note", NOTE_MAX]]) {
    assert.ok(migration.includes(`char_length(${column}) between 1 and ${max}`), column);
  }
  assert.ok(migration.includes(`state in (${ASK_STATES.map((state) => `'${state}'`).join(", ")})`));
  assert.ok(migration.includes(`via in (${ASK_VIAS.map((via) => `'${via}'`).join(", ")})`));
  assert.deepEqual(Object.keys(STATE_WORDS), ASK_STATES);
});

test("the table is closed and only the four functions are open", () => {
  assert.match(migration, /revoke all on private\.asks from public, anon, authenticated/);
  assert.equal((migration.match(/^grant execute/gm) ?? []).length, 4);
  assert.equal((migration.match(/^revoke all on function/gm) ?? []).length, 6);
  assert.doesNotMatch(migration, /\b(drop|truncate|alter)\b/i);
});

test("a sent link holds the code and never the key", () => {
  assert.equal(askLink("abcdefghjk23"), "https://zavqera.com/ask/abcdefghjk23");
  assert.ok(isAskCode("abcdefghjk23") && !isAskCode("ABCDEFGHJK23") && !isAskCode("card") && !isAskCode("abc"));
  assert.ok(isAskSecret("ab".repeat(32)) && !isAskSecret("ab"));
  assert.doesNotMatch(read("../components/ask-view.tsx"), /askLink\([^)]*secret/);
});

test("a request's own address is never counted", () => {
  for (const path of ["", "/made", "/answered", "/told", "/turn"]) assert.ok(COUNTED_ROUTES.includes(ASK_PATH + path));
  assert.equal(normaliseRoute(`${ASK_PATH}/abcdefghjk23`), "other");
  assert.equal(umamiPageFor(`${ASK_PATH}/abcdefghjk23`), null);
  assert.equal(normaliseLinkSource("ask-addon"), "utm.ask-addon");
});

test("a chat preview never says who asks or what for", () => {
  const page = read("../app/ask/[code]/page.tsx");
  const metadata = page.slice(page.indexOf("generateMetadata"), page.indexOf("export default"));
  assert.doesNotMatch(metadata, /readAsk|asker|\.what/);
  assert.match(metadata, /index: false/);
  assert.match(metadata, /no-referrer/);
});

test("words, days and what the database returns", () => {
  assert.equal(askText("  two\n lines ", 40), "two lines");
  assert.ok(isAskDay("2027-02-28") && !isAskDay("2027-02-30") && !isAskDay(""));
  assert.equal(parseAsk({ asker: "A", what: "B", state: "lost" }), null);
  assert.deepEqual(parseAsk({ asker: "A", what: "B", state: "done", note: "", due: "x" }), { asker: "A", what: "B", proof: null, due: null, state: "done", note: null, answeredAt: null });
  for (const code of ["INVALID", "LINK", "BUSY", "UNAVAILABLE", "ALREADY", "NOT_FOUND"]) assert.ok(ASK_ERRORS[code]);
});

test("the answer to send back opens on the answer and holds no key", () => {
  const text = askAnswerText({ state: "Done", what: "Send me the signed lease", note: "Signed 12 January", code: "abcdefghjk23" });
  assert.equal(text, "Done: Send me the signed lease\nSigned 12 January\n\nhttps://zavqera.com/ask/abcdefghjk23#watch");
  assert.equal(askAnswerText({ state: "On it", what: "Call me", note: null, code: "abcdefghjk23" }), "On it: Call me\n\nhttps://zavqera.com/ask/abcdefghjk23#watch");
});

test("whoever answers is told that no message goes out by itself, and whoever asks where the answer comes", () => {
  const view = read("../components/ask-view.tsx");
  assert.match(view, /answered && <AskTell/);
  assert.match(view, /W\.whereAnswer/);
  assert.match(W.tellText, /\{name\}/);
  // Nothing is sent by us: the three ways are the person's own apps.
  assert.doesNotMatch(view.slice(view.indexOf("function AskTell"), view.indexOf("function AskDelete")), /callAsk|fetch\(/);
});

test("every word is there in all five other languages", () => {
  for (const lang of ["ar", "de", "es", "fr", "nb"]) {
    const table = read(`../lib/i18n-tables/${lang}.ts`);
    for (const word of [...Object.values(W), "Someone needs one thing from you", "Answer with one tap. No account needed.", "Ask someone"]) {
      assert.ok(table.includes(`${JSON.stringify(word)}:`), `${lang}: ${word}`);
    }
  }
});

test("the add-on's place in Google's store is on the page, and nothing says it is still waiting", () => {
  assert.match(ASK_ADDON.store, /^https:\/\/workspace\.google\.com\/marketplace\/app\/[a-z_]+\/312213358161$/);
  assert.doesNotMatch(Object.values(W).join(" "), /not in Google/);
  assert.ok(COUNTED_ROUTES.includes("/ask/gmail"));
});
