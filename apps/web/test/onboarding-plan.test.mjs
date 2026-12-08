import assert from "node:assert/strict";
import test from "node:test";
import { ONBOARDING_LANGUAGES, onboardingAsPlan, onboardingPlan } from "../lib/onboarding-plan.mjs";

test("the plan is dated from the start date and grouped by phase", () => {
  const plan = onboardingPlan({ start: "2027-01-04" });
  assert.equal(plan.length, 14);
  assert.equal(plan[0].date, "2026-12-28");
  assert.equal(plan[3].date, "2027-01-04");
  assert.equal(plan.at(-1).date, "2027-04-05"); // 4 April is a Sunday
  assert.deepEqual([...new Set(plan.map((step) => step.phase))], ["before", "first30", "to60", "to90"]);
});

test("every language has every step", () => {
  for (const lang of ONBOARDING_LANGUAGES) assert.ok(onboardingPlan({ start: "2027-01-04", lang }).every((step) => step.text));
  assert.equal(onboardingPlan({ start: "x" })[0].date, "");
});

test("names replace roles in the ZAVQERA plan", () => {
  const plan = onboardingPlan({ start: "2027-01-04" }).slice(0, 2);
  assert.equal(onboardingAsPlan(plan, { hr: "Kari" }, "Onboarding"), "# Onboarding\n- Send the offer pack and first-day details (Kari) – 2026-12-28\n- Order the laptop and create the accounts – 2026-12-30");
});

test("no step lands on a weekend and check-ins sit in their own phase", () => {
  for (const start of ["2026-12-22", "2027-01-04", "2027-03-01", "2027-06-14"]) {
    const plan = onboardingPlan({ start });
    for (const step of plan.filter((s) => s.offset !== 0)) assert.ok(![0, 6].includes(new Date(`${step.date}T12:00:00Z`).getUTCDay()), `${start} ${step.date}`);
    assert.equal(plan.find((s) => s.offset === 30).phase, "first30");
    assert.equal(plan.find((s) => s.offset === 60).phase, "to60");
    assert.ok(plan.every((s, i) => i === 0 || s.date >= plan[i - 1].date));
  }
});
