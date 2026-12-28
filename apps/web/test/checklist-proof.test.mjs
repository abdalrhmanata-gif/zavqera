import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import test from "node:test";
import nextConfig from "../next.config.mjs";
import { listInLink, sharedHomePath } from "../lib/shared-list.mjs";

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
const saved = [["a", "First", "m1", "2026-12-01", 1, "Signed"], ["b", "Second", "", "2026-12-21", 0, ""], ["c", "Third", "", "2026-12-22", 0, ""]];

test("a step survives being kept and read again, in its order", () => {
  const steps = core.stepsOf(saved);
  assert.deepEqual(plain(steps[0]), { id: "a", name: "First", owner: "m1", due: "2026-12-01", done: true, proof: "Signed" });
  assert.deepEqual(plain(core.toSave(steps)), saved);
  assert.equal(core.toSave([{ ...steps[0], proof: "x".repeat(999) }])[0][5].length, core.PROOF_LENGTH);
});

test("a card holds what Trello allows and no more", () => {
  const plainSteps = Array.from({ length: 40 }, (_, n) => core.newStep(`Check the temperature of fridge number ${n}`));
  assert.equal(core.fits(core.toSave(plainSteps)), true);
  assert.equal(core.fits([["a", "x".repeat(4000)]]), false);
  assert.equal(new Set(plainSteps.map((step) => step.id)).size, 40);
});

test("a pasted list becomes one step for each line, without its marks", () => {
  assert.deepEqual(plain(core.namesIn("- [ ] Open the door\r\n* [x] Lights on\n\n3. Count the till\n4) 2 coffees\n☐ Alarm\n24 chairs out\n-5 degrees in the freezer")),
    ["Open the door", "Lights on", "Count the till", "2 coffees", "Alarm", "24 chairs out", "-5 degrees in the freezer"]);
  assert.deepEqual(plain(core.namesIn(" \n ")), []);
});

test("late means open and past its day; today is not late", () => {
  const count = core.countOf(core.stepsOf(saved), "2026-12-22");
  assert.deepEqual([count.total, count.done, count.late, count.next.id], [3, 1, 1, "b"]);
});

test("the link for someone without Trello fills in our shared list, with the open names only", () => {
  const steps = core.stepsOf([["a", "Milk | eggs & #1", "m1", "2026-12-01", 0, "secret"], ["b", "Done one", "", "", 1, ""], ["c", "Bread", "", "", 0, ""]]);
  const link = new URL(core.listLink("Café: 1 & 2", steps, "es"));
  assert.equal(link.origin + link.pathname, "https://zavqera.com/es/shared-list");
  assert.deepEqual(listInLink(link.hash, link.search), { title: "Café: 1 & 2", items: ["Milk / eggs & #1", "Bread"] });
  assert.doesNotMatch(link.href, /secret|m1|2026/);
  assert.equal(new URL(core.listLink("x", steps, "ar")).pathname, "/shared-list");
  assert.equal(core.listLink("x", core.stepsOf([["b", "Done", "", "", 1, ""]]), "en"), "");
  for (const language of Object.keys(load("words.js").ChecklistProofWords.all).filter((code) => code !== "ar")) assert.equal(new URL(core.listLink("x", steps, language)).pathname, sharedHomePath(language), language);
});

test("data that is not ours cannot break the page or become a script link", () => {
  for (const odd of ["x", null, {}, [1], [[]], [["a"]], [["a", " "]], [[1, "x"]]]) assert.deepEqual(plain(core.stepsOf(odd)), []);
  assert.deepEqual(plain(core.stepsOf([["a", "x", 1, "tomorrow", "yes", {}]])), [{ id: "a", name: "x", owner: "", due: "", done: false, proof: "" }]);
  assert.equal(core.linkIn("javascript:alert(1)"), "");
  assert.equal(core.linkIn("see https://example.com/a?b=1 ok"), "https://example.com/a?b=1");
  for (const file of ["section.js", "board.js", "welcome.js", "connector.js"]) assert.doesNotMatch(read(file), /innerHTML|insertAdjacentHTML|fetch\(|XMLHttpRequest|localStorage|getRestApi/);
});

test("nothing relies on Trello's checklist items, which a real board does not give", () => {
  for (const file of ["section.js", "board.js", "connector.js", "core.js"]) assert.doesNotMatch(read(file), /checkItems|["']checklists["']/);
});

test("every language has every word", () => {
  const { ChecklistProofWords: words } = load("words.js");
  const keys = Object.keys(words.all.en).sort();
  for (const [language, list] of Object.entries(words.all)) {
    assert.deepEqual(plain(Object.keys(list).sort()), plain(keys), language);
    assert.match(list.lateCount, /\{n\}/, language);
  }
  const used = new Set(["section.js", "board.js", "connector.js", "welcome.js"].flatMap((file) => [...read(file).matchAll(/(?:\bw|get\((?:t|now)\))\.(\w+)/g)].map((found) => found[1])));
  for (const word of used) assert.ok(words.all.en[word], word);
  assert.equal(words.current({ getContext: () => ({ locale: "nb" }) }), "nb");
  assert.equal(words.pick("pt-BR"), "pt");
  assert.equal(words.pick("no"), "nb");
  assert.equal(words.pick("ja"), "ja");
  assert.equal(words.pick("fi"), "en");
});

test("only Trello may frame these files, only Bored Button the hand game, and nobody the rest", async () => {
  const rules = await nextConfig.headers();
  const everywhere = rules.findIndex((rule) => rule.source === "/:path*");
  const powerUp = rules.findIndex((rule) => rule.source === "/checklist-proof/:path*");
  // Where two rules name the same header, Next.js sends the later one.
  assert.ok(powerUp > everywhere);
  assert.deepEqual(rules[powerUp].headers, [{ key: "Content-Security-Policy", value: "script-src 'self' https://p.trellocdn.com; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors https://trello.com https://*.trello.com" }]);
  const loose = rules.filter((rule) => rule.headers.some((header) => header.key === "Content-Security-Policy" && !header.value.includes("frame-ancestors 'none'")));
  assert.deepEqual(loose.map((rule) => rule.source), ["/checklist-proof/:path*", "/slap-the-quit"]);
  assert.ok(rules.findIndex((rule) => rule.source === "/slap-the-quit") > everywhere);
});
