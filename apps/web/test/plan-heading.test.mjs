import assert from "node:assert/strict";
import test from "node:test";
import { parsePastedPlan } from "../lib/pasted-plan.mjs";
import { closeAsPlan } from "../lib/close-calendar.mjs";
import { handoverAsPlan } from "../lib/handover.mjs";
import { importAsPlan } from "../lib/sheet-import.mjs";
import { onboardingAsPlan, onboardingPlan } from "../lib/onboarding-plan.mjs";
import { planHeading } from "../lib/plan-heading.mjs";
import { raciAsPlan } from "../lib/raci.mjs";
import { reportAsPlan } from "../lib/work-report.mjs";
import { rotaAsPlan } from "../lib/rota.mjs";

test("planHeading", () => {
  assert.equal(planHeading("  Shift handover:  Sara → Omar "), "# Shift handover: Sara → Omar");
  assert.equal(planHeading(""), "");
  assert.equal(planHeading("## x"), "# x");
});

test("every free tool's title survives the paste flow", () => {
  const cases = [
    ["Shift handover: Sara → Omar", handoverAsPlan({ title: "Shift handover: Sara → Omar", to: "Omar", open: "Call the supplier\nReorder gloves" })],
    ["Onboarding – Lena", onboardingAsPlan(onboardingPlan({ start: "2027-01-04" }), {}, "Onboarding – Lena")],
    ["Close Dec", closeAsPlan([{ step: "Bank reconciliation", date: "2027-01-04" }, { step: "Lock the period", date: "2027-01-05" }], "Close Dec")],
    ["Import", importAsPlan([{ task: "Call the bank" }, { task: "Send the invoice" }], "Import")],
    ["Rota", rotaAsPlan({ rows: [{ task: "Empty the bins", cells: ["Sara"] }, { task: "Clean the kitchen", cells: [] }] }, "Rota")],
    ["RACI", raciAsPlan([["R"], ["A"]], ["Approve the budget", "Send the invoices"], ["Sara"], "RACI")],
  ];
  for (const [title, text] of cases) assert.equal(parsePastedPlan(text)?.title, title, text);
  const report = reportAsPlan({ job: "Boiler service", client: "Acme", items: [{ task: "Bleed the radiators" }, { task: "Check the pressure" }] });
  assert.equal(parsePastedPlan(report)?.title, "Boiler service – Acme");
});

test("a step that starts with a number word keeps it", () => {
  const plan = parsePastedPlan("- 30-day check-in with the manager\n- 60-day review against the goals\n1- Call the bank\n2. Send the invoice");
  assert.deepEqual(plan.steps.map((s) => s.text ?? s), ["30-day check-in with the manager", "60-day review against the goals", "Call the bank", "Send the invoice"]);
});
