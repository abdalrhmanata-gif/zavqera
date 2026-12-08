import assert from "node:assert/strict";
import test from "node:test";
import { IMPORT_EXAMPLE, importAsPlan, importRows, splitRows } from "../lib/sheet-import.mjs";

test("a paste from a spreadsheet keeps its columns by header", () => {
  const { steps, header } = importRows(IMPORT_EXAMPLE);
  assert.equal(header, true);
  assert.equal(steps.length, 4);
  assert.deepEqual(steps[0], { task: "Send the welcome email", owner: "Sara", due: "2026-12-10", proof: "Link to the sent email" });
});

test("CSV with quotes, semicolons and a Norwegian header", () => {
  const { steps } = importRows('Oppgave;Ansvarlig;Frist\n"Avstem bank; alle kontoer";Kari;5. jan\n"Send ""rapport""";Ola;');
  assert.deepEqual(steps, [
    { task: "Avstem bank; alle kontoer", owner: "Kari", due: "5. jan", proof: "" },
    { task: 'Send "rapport"', owner: "Ola", due: "", proof: "" },
  ]);
});

test("no header: first column is the task, a number column is skipped", () => {
  assert.deepEqual(importRows("1\tCall the bank\n2\tSend invoice").steps.map((step) => step.task), ["Call the bank", "Send invoice"]);
  assert.deepEqual(importRows("Call the bank\nSend invoice").steps.map((step) => step.task), ["Call the bank", "Send invoice"]);
  assert.deepEqual(splitRows("﻿a,b\n\n"), [["a", "b"]]);
});

test("the plan for ZAVQERA keeps owner, date and proof", () => {
  assert.equal(importAsPlan([{ task: "Call", owner: "Sara", due: "Fri", proof: "note" }, { task: "Send", owner: "", due: "", proof: "" }], "List"), "# List\n- Call (Sara) – Fri [proof: note]\n- Send");
});
