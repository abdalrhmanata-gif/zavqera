import { test } from "node:test";
import assert from "node:assert/strict";
import { ZAPIER_ACTIONS, accountLabel, isAction, lines, nextOpenStepId, shapeResult, toolArgs } from "../lib/zapier.mjs";
import { BOUNDS, TOOLS } from "../lib/mcp/tools.mjs";
import { missionDetail } from "../lib/mcp/format.mjs";
import { ZAPIER_API_DOCS as DOCS } from "../lib/zapier-api-docs.mjs";
import { COUNTED_ROUTES } from "../lib/metrics-routes.mjs";

test("every action maps to a real tool and a method", () => {
  const names = new Set(TOOLS.map((tool) => tool.name));
  for (const [action, [method, tool]] of Object.entries(ZAPIER_ACTIONS)) {
    assert.ok(method === "GET" || method === "POST", action);
    if (tool) assert.ok(names.has(tool), `${action} → ${tool}`);
  }
  assert.ok(isAction("create-mission"));
  assert.ok(!isAction("toString"));
});

test("form fields become tool arguments", () => {
  assert.deepEqual(lines("1. Book it\n- Pay\n\n• Go "), ["Book it", "Pay", "Go"]);
  assert.deepEqual(lines(["a", " ", "b"]), ["a", "b"]);
  const created = toolArgs("create-mission", { name: "Onboard Acme", steps: "Send contract\nKick-off call", target_date: "2027-01-31T00:00:00Z" });
  assert.equal(created.name, "Onboard Acme");
  assert.ok(created.intent.length >= 12);
  assert.deepEqual(created.steps, ["Send contract", "Kick-off call"]);
  assert.equal(created.target_date, "2027-01-31");
  assert.equal(toolArgs("create-mission", { name: "X" }).steps, undefined);
  assert.deepEqual(toolArgs("complete-step", { mission_id: " m ", proof_note: "Ref 1" }), { mission_id: "m", step_id: "", proof_note: "Ref 1" });
});

test("answers carry an id, lists stay arrays", () => {
  const missions = shapeResult("missions", { missions: [{ mission_id: "a", name: "Client onboarding" }, { mission_id: "b", name: "Month-end" }] });
  assert.deepEqual(missions.map((m) => m.id), ["a", "b"]);
  assert.deepEqual(shapeResult("find-mission", { missions: [{ mission_id: "a", name: "Client onboarding" }, { mission_id: "b", name: "Month-end" }] }, { name: "month" }).map((m) => m.id), ["b"]);
  assert.equal(shapeResult("create-mission", { mission: { mission_id: "c", name: "New" } }).id, "c");
  assert.deepEqual(shapeResult("missions", undefined), []);
  assert.equal(nextOpenStepId({ steps: [{ step_id: "1", status: "done" }, { step_id: "2", status: "not_started" }] }), "2");
  assert.equal(nextOpenStepId({ steps: [{ step_id: "1", status: "done" }] }), "");
});

test("the account label never shows the whole address", () => {
  assert.equal(accountLabel("someone@example.com"), "so***@example.com");
  assert.equal(accountLabel(undefined), "ZAVQERA account");
});

test("the API documentation covers every endpoint, with its real method, and nothing else", () => {
  assert.deepEqual(Object.fromEntries(DOCS.endpoints.map((e) => [e.action, e.method])), Object.fromEntries(Object.entries(ZAPIER_ACTIONS).map(([action, [method]]) => [action, method])));
  assert.ok(COUNTED_ROUTES.includes("/integrations/zapier/api"));
});

test("the documented fields and limits are the real ones", () => {
  const sample = missionDetail({ id: "m", name: "n", status: "ACTIVE", progress: 0, actionsCompleted: 0, actionsTotal: 1, intent: "i", criteria: [], outcomes: [], actions: [{ id: "s", title: "t", status: "PENDING" }] }, undefined, "https://zavqera.com", "2026-12-23");
  const documented = JSON.parse(DOCS.missionExample);
  assert.deepEqual(Object.keys(documented).sort(), ["id", ...Object.keys(sample)].sort());
  assert.deepEqual(Object.keys(documented.steps[0]).sort(), Object.keys(sample.steps[0]).sort());
  const all = JSON.stringify(DOCS);
  for (const value of [BOUNDS.name, BOUNDS.steps, BOUNDS.criteria]) assert.ok(all.includes(`${value}`), String(value));
});

test("the step dropdown lists the open steps, and lists or lines both work", () => {
  const steps = [{ step_id: "1", title: "A", status: "done" }, { step_id: "2", title: "B", status: "not_started" }, { step_id: "3", title: "C", status: "cancelled" }];
  assert.deepEqual(shapeResult("steps", { mission: { steps } }).map((s) => s.id), ["2"]);
  assert.deepEqual(toolArgs("steps", { mission_id: " m " }), { mission_id: "m" });
  assert.deepEqual(lines(["A\nB", "C"]), ["A", "B", "C"]);
  assert.deepEqual(lines("A\nB"), ["A", "B"]);
  assert.deepEqual(lines(undefined), []);
});
