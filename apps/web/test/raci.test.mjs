import assert from "node:assert/strict";
import test from "node:test";
import { RACI_EXAMPLE, accountableFor, nextRole, raciAsPlan, raciProblems, resizeGrid } from "../lib/raci.mjs";
import { rotaLines } from "../lib/rota.mjs";

const tasks = rotaLines(RACI_EXAMPLE.tasks, 20);
const people = rotaLines(RACI_EXAMPLE.people, 20);

test("pressing a cell cycles blank, R, A, C, I", () => {
  assert.deepEqual(["", "R", "A", "C", "I"].map(nextRole), ["R", "A", "C", "I", ""]);
  assert.equal(nextRole("x"), "");
});

test("the example is a sound RACI with one accountable per task", () => {
  const grid = resizeGrid(tasks, people, RACI_EXAMPLE.grid);
  assert.ok(Object.values(raciProblems(grid, tasks, people)).every((list) => list.length === 0));
  assert.equal(accountableFor(grid, "Approve the budget", people), "Finance");
});

test("gaps are found: no A, two A, nobody responsible", () => {
  const grid = resizeGrid(["T1", "T2", "T3"], ["P", "Q"], { T1: { P: "R" }, T2: { P: "A", Q: "A" }, T3: { P: "C" } });
  const problems = raciProblems(grid, ["T1", "T2", "T3"], ["P", "Q"]);
  assert.deepEqual(problems.T1, ["no-a"]);
  assert.deepEqual(problems.T2, ["many-a", "no-r"]);
  assert.deepEqual(problems.T3, ["no-a", "no-r"]);
});

test("resizing keeps roles for names that stay and drops the rest", () => {
  const grid = resizeGrid(["T1", "T2"], ["P"], { T1: { P: "A", Gone: "R" }, Old: { P: "R" } });
  assert.deepEqual(grid, { T1: { P: "A" }, T2: { P: "" } });
});

test("the plan for ZAVQERA names the accountable person", () => {
  const grid = resizeGrid(tasks, people, RACI_EXAMPLE.grid);
  assert.match(raciAsPlan(grid, tasks, people, "RACI"), /^# RACI\n- Approve the budget \(Finance\)/);
});
