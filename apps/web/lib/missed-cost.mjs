// What missed or late tasks cost a team, from the team's own numbers.
// No industry averages are assumed: every figure comes from the inputs.

export const MISSED_COST_DEFAULTS = Object.freeze({ tasks: 200, missedPercent: 5, minutesToFix: 45, hourlyCost: 40, extraCost: 0 });

function num(value, min, max) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
}

/** Monthly and yearly cost of missed tasks: rework time plus any direct cost per miss. */
export function missedTaskCost(input = {}) {
  const tasks = num(input.tasks, 0, 1_000_000);
  const missedPercent = num(input.missedPercent, 0, 100);
  const minutesToFix = num(input.minutesToFix, 0, 10_000);
  const hourlyCost = num(input.hourlyCost, 0, 100_000);
  const extraCost = num(input.extraCost, 0, 10_000_000);
  const missed = (tasks * missedPercent) / 100;
  const hours = (missed * minutesToFix) / 60;
  const reworkCost = hours * hourlyCost;
  const directCost = missed * extraCost;
  const monthly = reworkCost + directCost;
  return { missed, hours, reworkCost, directCost, monthly, yearly: monthly * 12, yearlyHours: hours * 12 };
}

/** What a given cut in missed tasks would save per year. */
export function missedTaskSaving(input = {}, cutPercent = 50) {
  const cut = num(cutPercent, 0, 100) / 100;
  const result = missedTaskCost(input);
  return { yearly: result.yearly * cut, yearlyHours: result.yearlyHours * cut };
}
