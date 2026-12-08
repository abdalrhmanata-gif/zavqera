import assert from "node:assert/strict";
import test from "node:test";
import { MISSED_COST_DEFAULTS, missedTaskCost, missedTaskSaving } from "../lib/missed-cost.mjs";

test("the cost is rework time plus direct cost per miss", () => {
  const result = missedTaskCost({ tasks: 200, missedPercent: 5, minutesToFix: 60, hourlyCost: 40, extraCost: 10 });
  assert.equal(result.missed, 10);
  assert.equal(result.hours, 10);
  assert.equal(result.reworkCost, 400);
  assert.equal(result.directCost, 100);
  assert.equal(result.monthly, 500);
  assert.equal(result.yearly, 6000);
  assert.equal(result.yearlyHours, 120);
});

test("bad input is clamped, never NaN", () => {
  const result = missedTaskCost({ tasks: "x", missedPercent: 400, minutesToFix: -5 });
  assert.equal(result.monthly, 0);
  assert.ok(Object.values(missedTaskCost(MISSED_COST_DEFAULTS)).every(Number.isFinite));
});

test("a cut in misses saves that share", () => {
  assert.deepEqual(missedTaskSaving({ tasks: 200, missedPercent: 5, minutesToFix: 60, hourlyCost: 40 }, 50), { yearly: 2400, yearlyHours: 60 });
});
