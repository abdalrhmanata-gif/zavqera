import { test } from "node:test";
import assert from "node:assert/strict";
import { ZAPIER_ACTIONS, isAction, lines, nextOpenStepId, shapeResult, toolArgs } from "../lib/zapier.mjs";
import { TOOLS } from "../lib/mcp/tools.mjs";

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
