import assert from "node:assert/strict";
import test from "node:test";
import { ONBOARDING_LANGUAGES, onboardingAsPlan, onboardingPlan } from "../lib/onboarding-plan.mjs";

test("the plan is dated from the start date and grouped by phase", () => {
  const plan = onboardingPlan({ start: "2027-01-04" });
  assert.equal(plan.length, 14);
  assert.equal(plan[0].date, "2026-12-28");
  assert.equal(plan[3].date, "2027-01-04");
  assert.equal(plan.at(-1).date, "2027-04-04");
  assert.deepEqual([...new Set(plan.map((step) => step.phase))], ["before", "first30", "to60", "to90"]);
});

test("every language has every step", () => {
  for (const lang of ONBOARDING_LANGUAGES) assert.ok(onboardingPlan({ start: "2027-01-04", lang }).every((step) => step.text));
  assert.equal(onboardingPlan({ start: "x" })[0].date, "");
});

test("names replace roles in the ZAVQERA plan", () => {
  const plan = onboardingPlan({ start: "2027-01-04" }).slice(0, 2);
  assert.equal(onboardingAsPlan(plan, { hr: "Kari" }, "Onboarding"), "Onboarding\n- Send the offer pack and first-day details (Kari) – 2026-12-28\n- Order the laptop and create the accounts – 2026-12-30");
});
