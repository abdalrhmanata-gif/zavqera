import assert from "node:assert/strict";
import test from "node:test";
import { REPORT_EXAMPLE, cleanReport, decodeReport, encodeReport, parseWorkLines, reportAsPlan } from "../lib/work-report.mjs";

test("work lines keep the proof written after a bar or 'proof:'", () => {
  assert.deepEqual(parseWorkLines("- Windows cleaned | photo of each room\n2. Keys returned (proof: signed by J. Olsen)\n\nFloors mopped – proof: photo"), [
    { task: "Windows cleaned", proof: "photo of each room" },
    { task: "Keys returned", proof: "signed by J. Olsen" },
    { task: "Floors mopped", proof: "photo" },
  ]);
  assert.equal(parseWorkLines(REPORT_EXAMPLE.lines).length, 6);
});

test("a report survives the link and nothing else gets in", () => {
  const report = { ...REPORT_EXAMPLE, date: "2026-12-08", items: parseWorkLines(REPORT_EXAMPLE.lines), extra: "<script>" };
  const decoded = decodeReport(encodeReport(report));
  assert.deepEqual(decoded, cleanReport(report));
  assert.equal("extra" in decoded, false);
  assert.equal(decodeReport("not-a-report"), null);
  assert.equal(decodeReport(encodeReport({ business: "x" })), null);
});

test("Arabic and Norwegian text survive the link", () => {
  const report = { business: "شركة النظافة", client: "Kunde AS", items: [{ task: "Rengjort kjøkkenet", proof: "صورة" }] };
  assert.equal(decodeReport(encodeReport(report)).items[0].proof, "صورة");
});

test("fields are trimmed to their limits and bad dates dropped", () => {
  const clean = cleanReport({ business: "a".repeat(500), date: "8/12/2026", items: [{ task: " x  y ", proof: "" }] });
  assert.equal(clean.business.length, 120);
  assert.equal(clean.date, "");
  assert.equal(clean.items[0].task, "x y");
});

test("the plan for ZAVQERA keeps the proof", () => {
  assert.equal(reportAsPlan({ job: "Deep clean", client: "Acme", items: [{ task: "Windows", proof: "photo" }] }), "# Deep clean – Acme\n- Windows (proof: photo)");
});
