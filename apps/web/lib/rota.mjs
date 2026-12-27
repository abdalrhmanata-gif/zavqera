// A duty rota: tasks down the side, days or weeks across the top, one person
// in each cell. People are rotated so the load is even and nobody gets the
// same task every time. Rules only, no AI; dates are plain ISO strings so
// the page can name them in the reader's language.

import { planHeading } from "./plan-heading.mjs";
import { cleanStep } from "./pasted-plan.mjs";
import { addDays } from "./plan-dates.mjs";
import { cleanNames, namesIn } from "./shared-list.mjs";

export const ROTA_LIMITS = Object.freeze({ tasks: 20, people: 20, periods: 12, name: 60 });

/** Lines → unique, cleaned names (tasks or people). */
export function rotaLines(value, max) {
  const out = [];
  const seen = new Set();
  for (const raw of String(value ?? "").replace(/\r\n?/g, "\n").split(/\n|,(?=\s*\S)/)) {
    const name = cleanStep(raw).slice(0, ROTA_LIMITS.name);
    const key = name.toLocaleLowerCase();
    if (!name || seen.has(key)) continue;
    seen.add(key);
    out.push(name);
    if (out.length >= max) break;
  }
  return out;
}

/**
 * The rota: `{ dates, rows: [{ task, cells: [person] }], load: { person: count } }`.
 * `every` is "day" (one column per day) or "week" (one column per week, dated
 * by its first day). Task t in period p goes to person (t + p) mod n, so each
 * person moves to the next task each period and the counts stay within one.
 */
export function buildRota({ tasks, people, start, every = "day", periods = 7 }) {
  const taskList = Array.isArray(tasks) ? tasks.slice(0, ROTA_LIMITS.tasks) : [];
  const peopleList = Array.isArray(people) ? people.slice(0, ROTA_LIMITS.people) : [];
  const count = Math.max(1, Math.min(ROTA_LIMITS.periods, Math.floor(Number(periods) || 0)));
  const step = every === "week" ? 7 : 1;
  const first = /^\d{4}-\d{2}-\d{2}$/.test(String(start ?? "")) ? String(start) : null;
  const dates = Array.from({ length: count }, (_, index) => (first ? addDays(first, index * step) : ""));
  const load = Object.fromEntries(peopleList.map((person) => [person, 0]));
  const rows = taskList.map((task, taskIndex) => ({
    task,
    cells: dates.map((_, period) => {
      if (!peopleList.length) return "";
      const person = peopleList[(taskIndex + period) % peopleList.length];
      load[person] += 1;
      return person;
    }),
  }));
  return { dates, rows, load };
}

/** The rota as steps for ZAVQERA: one step per task, with this period's person. */
export function rotaAsPlan(rota, title = "") {
  return [planHeading(title), ...rota.rows.map((row) => `- ${row.task}${row.cells[0] ? ` (${row.cells[0]})` : ""}`)].filter(Boolean).join("\n");
}

/**
 * The rota as a shared list that takes turns: each task comes back every day or
 * week, and the names on it stand in the order of the table. Null when the
 * names together are too long for one task, so nobody is dropped in silence.
 */
export function rotaAsList(rota, people, every, today) {
  const names = namesIn(people.join(","));
  if (names.length !== people.length || namesIn(cleanNames(names)).length !== names.length) return null;
  const due = rota.dates[0] || today;
  return rota.rows.map(({ task }, index) => ({ text: task, every, due, person: cleanNames(names.map((_, turn) => names[(index + turn) % names.length])) || undefined }));
}

export const ROTA_EXAMPLE = {
  tasks: "Open the office and check the alarm\nEmpty the dishwasher\nTake out recycling\nWater the plants\nLock up and set the alarm",
  people: "Sara\nOmar\nLena\nTom",
};
