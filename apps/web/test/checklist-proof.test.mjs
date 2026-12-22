import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import test from "node:test";
import nextConfig from "../next.config.mjs";

// Checklist Proof, the Trello Power-Up in public/checklist-proof.
const folder = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "checklist-proof");
const read = (file) => readFileSync(join(folder, file), "utf8");
function load(...files) {
  const sandbox = { URL };
  sandbox.self = sandbox;
  for (const file of files) vm.runInNewContext(read(file), sandbox);
  return sandbox;
}
const { ChecklistProof: core } = load("core.js");
const plain = (value) => JSON.parse(JSON.stringify(value));
const lists = [{ name: "Launch", checkItems: [
  { id: "b", name: "Second", state: "incomplete", pos: 2 },
  { id: "a", name: "First", state: "complete", pos: 1 },
  { id: "c", name: "Third", state: "incomplete", pos: 3, idMember: "m9", due: "2026-12-30T12:00:00.000Z" },
] }];

test("items keep Trello's order, state and own dates, and get what the team added", () => {
  const steps = core.stepsOf(lists, { a: ["m1", "2026-12-01", "Signed"], gone: ["m1", "", "x"] });
  assert.deepEqual(plain(steps.map((step) => step.id)), ["a", "b", "c"]);
  assert.deepEqual([steps[0].done, steps[0].owner, steps[0].due, steps[0].proof], [true, "m1", "2026-12-01", "Signed"]);
  assert.deepEqual([steps[2].owner, steps[2].due], ["m9", "2026-12-30"]);
});

test("only items that exist and have something are kept, within Trello's limit", () => {
  const steps = core.stepsOf(lists, { a: ["m1", "2026-12-01", "x".repeat(999)], gone: ["m1", "", "x"] });
  const saved = plain(core.toSave(steps));
  assert.deepEqual(Object.keys(saved), ["a", "c"]);
  assert.equal(saved.a[2].length, core.PROOF_LENGTH);
  assert.equal(core.fits(saved), true);
  assert.equal(core.fits({ a: ["", "", "x".repeat(4000)] }), false);
});

test("a cleared field stays cleared, even where Trello has a member and a date", () => {
  const steps = core.stepsOf(lists, { c: ["", "2026-12-31", ""] });
  assert.deepEqual([steps[2].owner, steps[2].due], ["", "2026-12-31"]);
});

test("late means open and past its day; today is not late", () => {
  const steps = core.stepsOf(lists, { a: ["", "2026-12-01", ""], b: ["", "2026-12-21", ""], c: ["", "2026-12-22", ""] });
  const count = core.countOf(steps, "2026-12-22");
  assert.deepEqual([count.total, count.done, count.late, count.unproven, count.next.id], [3, 1, 1, 1, "b"]);
});

test("data that is not ours cannot break the page or become a script link", () => {
  assert.deepEqual(plain(core.clean("x")), { owner: "", due: "", proof: "" });
  assert.deepEqual(plain(core.clean([1, "tomorrow", {}])), { owner: "", due: "", proof: "" });
  assert.equal(core.linkIn("javascript:alert(1)"), "");
  assert.equal(core.linkIn("see https://example.com/a?b=1 ok"), "https://example.com/a?b=1");
  for (const file of ["section.js", "board.js", "welcome.js", "connector.js"]) assert.doesNotMatch(read(file), /innerHTML|insertAdjacentHTML|fetch\(|XMLHttpRequest|localStorage|getRestApi/);
});

test("every language has every word", () => {
  const { ChecklistProofWords: words } = load("words.js");
  const keys = Object.keys(words.all.en).sort();
  for (const [language, list] of Object.entries(words.all)) {
    assert.deepEqual(plain(Object.keys(list).sort()), plain(keys), language);
    assert.match(list.lateCount, /\{n\}/, language);
  }
  assert.equal(words.pick("pt-BR"), "pt");
  assert.equal(words.pick("no"), "nb");
  assert.equal(words.pick("ja"), "en");
});

test("only Trello may frame these files, and nobody may frame the rest", async () => {
  const rules = await nextConfig.headers();
  const everywhere = rules.findIndex((rule) => rule.source === "/:path*");
  const powerUp = rules.findIndex((rule) => rule.source === "/checklist-proof/:path*");
  // Where two rules name the same header, Next.js sends the later one.
  assert.ok(powerUp > everywhere);
  assert.deepEqual(rules[powerUp].headers, [{ key: "Content-Security-Policy", value: "frame-ancestors https://trello.com https://*.trello.com" }]);
  const loose = rules.filter((rule) => rule.headers.some((header) => header.key === "Content-Security-Policy" && !header.value.includes("'none'")));
  assert.deepEqual(loose.map((rule) => rule.source), ["/checklist-proof/:path*"]);
});
