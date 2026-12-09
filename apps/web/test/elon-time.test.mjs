import { test } from "node:test";
import assert from "node:assert/strict";
import { ELON_LABELS as L, elonPromises, elonRow, elonSummary } from "../lib/elon-time.mjs";
import { COUNTED_ROUTES } from "../lib/metrics-routes.mjs";

const CHECKED = new Date("2026-12-09T00:00:00Z");

test("every promise has two https sources, a date said before the due date, and no Wikipedia", () => {
  const ids = new Set();
  for (const p of elonPromises) {
    assert.ok(!ids.has(p.id), `duplicate ${p.id}`);
    ids.add(p.id);
    assert.ok(p.sources.length >= 2, p.id);
    for (const [, href] of p.sources) {
      assert.match(href, /^https:\/\//, p.id);
      assert.doesNotMatch(href, /wikipedia\.org/i, p.id);
    }
    assert.ok(Date.parse(p.said) < Date.parse(p.due), `${p.id} said before due`);
    if (p.outcomeDate) assert.ok(Date.parse(p.outcomeDate) > Date.parse(p.said), `${p.id} outcome after said`);
  }
});

test("the multiplier is measured from the day the promise was made", () => {
  const row = elonRow({ id: "x", company: "X", title: "x", said: "2020-01-01", saidLabel: "", promised: "", due: "2021-01-01", outcome: "", outcomeDate: "2022-01-01", sources: [] }, CHECKED);
  assert.equal(row.state, "late");
  assert.equal(row.multiplier, 2);
  const early = elonRow({ id: "y", company: "Y", title: "y", said: "2020-01-01", saidLabel: "", promised: "", due: "2021-01-01", outcome: "", outcomeDate: "2020-07-02", sources: [] }, CHECKED);
  assert.equal(early.state, "on_time");
  assert.equal(early.multiplier, 0.5);
  const open = elonRow({ id: "z", company: "Z", title: "z", said: "2026-01-01", saidLabel: "", promised: "", due: "2027-01-01", outcome: "", sources: [] }, CHECKED);
  assert.equal(open.state, "not_due");
  assert.equal(open.multiplier, null);
});

test("the summary on the checked date matches what was published", () => {
  const s = elonSummary(CHECKED);
  assert.equal(s.counted + s.notDue, elonPromises.length);
  assert.equal(s.onTime + s.late + s.notDelivered, s.counted);
  assert.deepEqual({ counted: s.counted, onTime: s.onTime, late: s.late, notDelivered: s.notDelivered, notDue: s.notDue }, { counted: 19, onTime: 4, late: 6, notDelivered: 9, notDue: 1 });
  assert.equal(s.median, 2.2);
  assert.equal(s.medianDelivered, 1.6);
  assert.match(L.medianText(s), /19 promises/);
  assert.ok(`${L.metaTitle} · Zavqera`.length <= 70);
  assert.ok(L.metaDescription.length <= 160, `${L.metaDescription.length}`);
});

test("multipliers of undelivered promises only grow", () => {
  const later = elonSummary(new Date("2027-12-09T00:00:00Z"));
  const now = elonSummary(CHECKED);
  for (const row of now.rows.filter((r) => r.state === "not_delivered")) {
    const next = later.rows.find((r) => r.id === row.id);
    assert.ok(next.multiplier >= row.multiplier, row.id);
  }
});

test("the page is counted", () => {
  assert.ok(COUNTED_ROUTES.includes("/promises/elon-time"));
});
