// A RACI matrix: for each task, who is Responsible (does it), Accountable
// (owns the result, exactly one), Consulted and Informed. The rules that make
// a RACI useful are checked here so the page can point at the gaps.

import { planHeading } from "./plan-heading.mjs";
export const RACI_ROLES = Object.freeze(["", "R", "A", "C", "I"]);

/** The next role when a cell is pressed: blank → R → A → C → I → blank. */
export function nextRole(role) {
  const index = RACI_ROLES.indexOf(String(role ?? ""));
  return RACI_ROLES[(index + 1) % RACI_ROLES.length];
}

/** A grid of tasks × people, keeping any roles already set for the same names. */
export function resizeGrid(tasks, people, previous = {}) {
  const grid = {};
  for (const task of tasks) {
    grid[task] = {};
    for (const person of people) {
      const role = previous?.[task]?.[person];
      grid[task][person] = RACI_ROLES.includes(role) ? role : "";
    }
  }
  return grid;
}

/**
 * Problems per task: "no-a" (nobody accountable), "many-a" (more than one),
 * "no-r" (nobody does it). An empty list means the row is sound.
 */
export function raciProblems(grid, tasks, people) {
  const problems = {};
  for (const task of tasks) {
    const roles = people.map((person) => grid?.[task]?.[person] ?? "");
    const a = roles.filter((role) => role === "A").length;
    const list = [];
    if (a === 0) list.push("no-a");
    if (a > 1) list.push("many-a");
    if (!roles.includes("R") && a !== 1) list.push("no-r");
    problems[task] = list;
  }
  return problems;
}

/** The accountable person of a task, or "" when there is not exactly one. */
export function accountableFor(grid, task, people) {
  const owners = people.filter((person) => grid?.[task]?.[person] === "A");
  return owners.length === 1 ? owners[0] : "";
}

/** The matrix as steps for ZAVQERA: one step per task, owned by its A. */
export function raciAsPlan(grid, tasks, people, title = "") {
  return [planHeading(title), ...tasks.map((task) => {
    const owner = accountableFor(grid, task, people);
    return `- ${task}${owner ? ` (${owner})` : ""}`;
  })].filter(Boolean).join("\n");
}

export const RACI_EXAMPLE = {
  tasks: "Approve the budget\nWrite the project brief\nBook the supplier\nUpdate the client\nSign off the launch",
  people: "Project manager\nFinance\nDesigner\nClient lead",
  grid: {
    "Approve the budget": { "Project manager": "R", Finance: "A", Designer: "I", "Client lead": "C" },
    "Write the project brief": { "Project manager": "A", Finance: "C", Designer: "R", "Client lead": "C" },
    "Book the supplier": { "Project manager": "A", Finance: "R", Designer: "", "Client lead": "I" },
    "Update the client": { "Project manager": "C", Finance: "", Designer: "I", "Client lead": "A" },
    "Sign off the launch": { "Project manager": "A", Finance: "I", Designer: "C", "Client lead": "R" },
  },
};
