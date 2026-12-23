import assert from "node:assert/strict";
import test from "node:test";
import { PASTE_EXAMPLES, PASTE_MAX_STEPS, PASTE_STEP_MAX_LENGTH, cleanStep, parsePastedPlan, sanitisePlan } from "../lib/pasted-plan.mjs";
import { PLAN_CODE_MAX_LENGTH, decodePlan, encodePlan } from "../lib/pasted-plan-codec.mjs";
import { COUNTED_ROUTES } from "../lib/metrics-routes.mjs";

// "Paste any plan" turns a plan written elsewhere into steps with no AI. The
// promise on the page is that each line becomes a step and nothing else
// happens to it, so these pin what is kept, what is dropped and the name.

test("an assistant's numbered plan keeps its steps and drops the chatter around it", () => {
  const plan = parsePastedPlan(PASTE_EXAMPLES.en);
  assert.equal(plan.title, "Open a small coffee shop");
  assert.equal(plan.steps.length, 6);
  assert.equal(plan.steps[0], "Write a one-page budget with rent, equipment and three months of costs");
  assert.ok(plan.steps.every((step) => !/let me know|sure|\*\*/i.test(step)));
});

test("the sample in every language gives six steps and a name", () => {
  for (const [language, sample] of Object.entries(PASTE_EXAMPLES)) {
    const plan = parsePastedPlan(sample);
    assert.ok(plan, language);
    assert.equal(plan.steps.length, 6, language);
    assert.ok(plan.title.length >= 5, `${language}: "${plan.title}"`);
    assert.ok(!/[!¡?:]$/.test(plan.title), `${language}: "${plan.title}"`);
  }
});

test("Arabic-Indic numbers, checkboxes and bullets are markers, not text", () => {
  assert.deepEqual(parsePastedPlan("١. اكتب الميزانية\n٢. اختر الموقع\n٣. وظّف الفريق").steps, ["اكتب الميزانية", "اختر الموقع", "وظّف الفريق"]);
  const moving = parsePastedPlan("Moving checklist:\n- [ ] Give notice\n- [x] Book movers\n• Change address");
  assert.equal(moving.title, "Moving checklist");
  assert.deepEqual(moving.steps, ["Give notice", "Book movers", "Change address"]);
  assert.equal(cleanStep("Step 3: **Call** the [bank](https://example.com)"), "Call the bank");
  assert.equal(cleanStep("Week 2 — Build"), "Week 2 — Build");
});

test("sub-points stay details of their step; sections give their own lists", () => {
  const nested = parsePastedPlan("1. **Research**\n   - Interview 5 customers\n   - Check competitors\n2. **Build**\n   - Make the page\n3. **Launch**");
  assert.deepEqual(nested.steps, ["Research", "Build", "Launch"]);
  const sections = parsePastedPlan("# Restaurant opening\n\n## 1. Paperwork\n- Register the company\n- Get the food licence\n\n## 2. Space\n- Sign the lease");
  assert.equal(sections.title, "Restaurant opening");
  assert.deepEqual(sections.steps, ["Register the company", "Get the food licence", "Sign the lease"]);
});

test("a table, code or a note beside the list adds no steps", () => {
  // As the extension sends a real ChatGPT answer (23 Dec 2026): one cell per line.
  const answer = parsePastedPlan("Opening a coffee shop needs a clear budget.\n### 5 Steps to Open a Small Coffee Shop\n1. Market Research: study competitors\n2. Business Plan: set your budget\n3. Setup: buy machines\n### Task Plan\nTask\nOwner\nWeek\nMarket research\nBusiness owner\nWeek 1\nBuy equipment\nBusiness owner\nWeek 2\n### Python Code\ntotal = 35 + 45");
  assert.equal(answer.title, "5 Steps to Open a Small Coffee Shop");
  assert.deepEqual(answer.steps, ["Market Research: study competitors", "Business Plan: set your budget", "Setup: buy machines"]);
  // A bare "Week 1" over a list says when; on its own it is all there is.
  assert.deepEqual(parsePastedPlan("Week 1\n- Sign the lease\nWeek 2\n- Hire a barista").steps, ["Sign the lease", "Hire a barista"]);
  assert.deepEqual(parsePastedPlan("Week 1: research\nWeek 2: build").steps, ["Week 1: research", "Week 2: build"]);
  // Lists in several sections: a section without one is still a step.
  assert.deepEqual(parsePastedPlan("## Paperwork\n- Register\n- Get a licence\n## Space\n- Sign the lease\n## Open the doors").steps, ["Register", "Get a licence", "Sign the lease", "Open the doors"]);
});

test("plain lines are steps, repeats are dropped, and one line is not a plan", () => {
  assert.deepEqual(parsePastedPlan("Book the venue\nSend invitations\nBook the venue").steps, ["Book the venue", "Send invitations"]);
  assert.deepEqual(parsePastedPlan("Call the bank; open the account; set up invoicing").steps, ["Call the bank", "Open the account", "Set up invoicing"]);
  assert.equal(parsePastedPlan("Just one thing"), null);
  assert.equal(parsePastedPlan(""), null);
});

test("a long plan is cut at the step limit and long steps are clipped", () => {
  const many = Array.from({ length: 40 }, (_, index) => `${index + 1}. Step number ${index + 1}`).join("\n");
  const plan = parsePastedPlan(many);
  assert.equal(plan.steps.length, PASTE_MAX_STEPS);
  assert.equal(plan.dropped, 40 - PASTE_MAX_STEPS);
  const long = parsePastedPlan(`- ${"word ".repeat(80)}\n- short step`);
  assert.ok(long.steps[0].length <= PASTE_STEP_MAX_LENGTH);
  assert.ok(long.steps[0].endsWith("…"));
});

test("the link carries the plan and survives the round trip", () => {
  const plan = parsePastedPlan(PASTE_EXAMPLES.ar);
  const code = encodePlan(plan);
  assert.match(code, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(decodePlan(code), { ...plan, dropped: 0 });
});

test("the largest plan a paste can make still fits in a link", () => {
  const steps = Array.from({ length: PASTE_MAX_STEPS }, (_, index) => `${index}: ${"خطوة مختلفة رقم " + index + " "}${"أبجدهوزحطيكلمنسعفصقرشتثخذضظغ".split("").sort(() => (index % 2 ? 1 : -1)).join("").repeat(5)}`);
  const code = encodePlan({ title: "خطة طويلة جداً", steps });
  assert.ok(code.length < PLAN_CODE_MAX_LENGTH, `${code.length}`);
});

test("a hand-written link gets no more than a paste could", () => {
  assert.equal(decodePlan("not a plan"), null);
  assert.equal(decodePlan("A".repeat(PLAN_CODE_MAX_LENGTH + 1)), null);
  assert.equal(decodePlan(Buffer.from("[\"x\",\"y\"]").toString("base64url")), null);
  assert.equal(sanitisePlan({ title: "x", steps: ["only one"] }), null);
  const many = sanitisePlan({ title: "t", steps: Array.from({ length: 60 }, (_, index) => `Call client ${index}`) });
  assert.equal(many.steps.length, PASTE_MAX_STEPS);
});

test("a plan shown on /try is counted, from a goal or from a paste", () => {
  assert.ok(COUNTED_ROUTES.includes("/try/goal"));
  assert.ok(COUNTED_ROUTES.includes("/try/pasted"));
});
