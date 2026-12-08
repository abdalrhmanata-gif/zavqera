import assert from "node:assert/strict";
import test from "node:test";
import { HANDOVER_SECTIONS, handoverAsPlan, handoverLines } from "../lib/handover.mjs";

test("lines lose bullets, numbers and checkboxes", () => {
  assert.deepEqual(handoverLines("- a\n\n2) b\n[ ] c\n• d\n  "), ["a", "b", "c", "d"]);
});

test("open items become steps for the person taking over", () => {
  assert.equal(handoverAsPlan({ title: "Handover", to: "Omar", open: "- Call the supplier\nReorder gloves", confirm: "Confirm the handover" }), "# Handover\n- Call the supplier (Omar)\n- Reorder gloves (Omar)\n- Confirm the handover (Omar)");
  assert.equal(handoverAsPlan({ open: "x" }), "- x");
});

test("both kinds have an open section", () => {
  for (const sections of Object.values(HANDOVER_SECTIONS)) assert.ok(sections.includes("open"));
});
