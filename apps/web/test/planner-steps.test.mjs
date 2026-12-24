import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { COUNTED_ROUTES } from "../lib/metrics-routes.mjs";
import { PLANNER_STEPS as W, PLANNER_STEPS_PATH } from "../lib/planner-steps.mjs";
import { importRows } from "../lib/sheet-import.mjs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("the Planner page can be found, counted and shared", () => {
  assert.ok(COUNTED_ROUTES.includes(PLANNER_STEPS_PATH));
  for (const file of ["../app/sitemap.ts", "../lib/share-cards.ts", "../lib/llms-txt.mjs", "../lib/public-cache.mjs", "../app/tools/page.tsx"]) assert.ok(read(file).includes(PLANNER_STEPS_PATH), file);
  assert.ok(W.metaDescription.length <= 160 && W.metaTitle.length <= 60);
});

test("it cites Microsoft's own pages, and every row fills the table", () => {
  for (const [, url] of W.sources) assert.match(url, /^https:\/\/(support|learn|www)\.microsoft\.com\//);
  for (const row of W.rows) assert.equal(row.length, W.columns.length);
});

test("a plain list and a table with Planner's column names both come in", () => {
  assert.deepEqual(importRows("Order the laptop\nCreate the account").steps.map((step) => step.task), ["Order the laptop", "Create the account"]);
  assert.deepEqual(importRows("Task Name\tAssigned To\tDue Date\nOrder the laptop\tMaya\t2027-01-05").steps[0], { task: "Order the laptop", owner: "Maya", due: "2027-01-05", proof: "" });
});
