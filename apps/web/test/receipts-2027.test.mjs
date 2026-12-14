import { test } from "node:test";
import assert from "node:assert/strict";
import { PROMISES_2027, RECEIPTS, RECEIPTS_LABELS as L, companyReceiptNo, receiptFor } from "../lib/receipts-2027.mjs";
import { COUNTED_ROUTES } from "../lib/metrics-routes.mjs";

test("every 2027 promise is dated in 2027, sourced twice and unique", () => {
  assert.ok(PROMISES_2027.length >= 8);
  const ids = new Set();
  for (const p of PROMISES_2027) {
    assert.ok(!ids.has(p.id), p.id); ids.add(p.id);
    assert.match(p.due, /^2027-\d{2}-\d{2}$/, p.id);
    assert.equal(p.sources.length, 2, p.id);
    for (const [label, href] of p.sources) { assert.ok(label.length > 3); assert.match(href, /^https:\/\//); }
    assert.notEqual(p.sources[0][1], p.sources[1][1], p.id);
    assert.equal(p.status, "open");
  }
});

test("receipts group by company and add up", () => {
  assert.equal(RECEIPTS.reduce((sum, r) => sum + r.items.length, 0), PROMISES_2027.length);
  assert.equal(receiptFor("tesla").company, "Tesla");
  assert.equal(receiptFor("nope"), null);
  assert.match(companyReceiptNo("Tesla"), /^2027-\d{4}$/);
  assert.ok(`${L.metaTitle} · Zavqera`.length <= 70);
  assert.ok(L.metaDescription.length <= 160, `${L.metaDescription.length}`);
  assert.ok(COUNTED_ROUTES.includes("/promises/2027"));
});
