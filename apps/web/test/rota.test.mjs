import assert from "node:assert/strict";
import test from "node:test";
import { ROTA_EXAMPLE, buildRota, rotaAsPlan, rotaLines } from "../lib/rota.mjs";

test("lines become unique cleaned names, commas split too", () => {
  assert.deepEqual(rotaLines("- Sara\n2. Omar\nsara\nLena, Tom\n\n", 20), ["Sara", "Omar", "Lena", "Tom"]);
  assert.equal(rotaLines("a\nb\nc", 2).length, 2);
});

test("a daily rota rotates people and keeps the load even", () => {
  const rota = buildRota({ tasks: rotaLines(ROTA_EXAMPLE.tasks, 20), people: rotaLines(ROTA_EXAMPLE.people, 20), start: "2026-12-07", every: "day", periods: 7 });
  assert.deepEqual(rota.dates, ["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13"]);
  assert.equal(rota.rows.length, 5);
  assert.deepEqual(rota.rows[0].cells.slice(0, 3), ["Sara", "Omar", "Lena"]);
  for (let day = 0; day < 7; day += 1) {
    const that = rota.rows.map((row) => row.cells[day]);
    assert.ok(new Set(that).size >= Math.min(4, 5) - 0, "people spread within a day");
  }
  const counts = Object.values(rota.load);
  assert.ok(Math.max(...counts) - Math.min(...counts) <= 1);
  assert.equal(counts.reduce((a, b) => a + b, 0), 35);
});

test("a weekly rota is dated by week and capped", () => {
  const rota = buildRota({ tasks: ["Payroll"], people: ["Ann", "Bo"], start: "2026-12-07", every: "week", periods: 99 });
  assert.equal(rota.dates.length, 12);
  assert.equal(rota.dates[1], "2026-12-14");
  assert.deepEqual(rota.rows[0].cells.slice(0, 3), ["Ann", "Bo", "Ann"]);
});

test("no people gives empty cells, a bad date gives no dates", () => {
  const rota = buildRota({ tasks: ["A"], people: [], start: "soon", periods: 2 });
  assert.deepEqual(rota.rows[0].cells, ["", ""]);
  assert.deepEqual(rota.dates, ["", ""]);
  assert.equal(rotaAsPlan(buildRota({ tasks: ["A", "B"], people: ["X"], periods: 1 }), "Week"), "# Week\n- A (X)\n- B (X)");
});
