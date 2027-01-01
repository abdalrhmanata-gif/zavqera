import assert from "node:assert/strict";
import test from "node:test";
import { PROMISE_STATUSES, daysLate, daysLeft, promiseCounts, trackedPromises } from "../lib/promises.mjs";

// The Promise Tracker names real companies. A wrong date costs more trust
// than the page earns, so every entry must carry its evidence.

test("every promise has a date, a known status and two https sources", () => {
  const ids = new Set();
  for (const entry of trackedPromises) {
    assert.ok(!ids.has(entry.id), `duplicate ${entry.id}`);
    ids.add(entry.id);
    assert.match(entry.due, /^\d{4}-\d{2}-\d{2}$/, entry.id);
    assert.ok(PROMISE_STATUSES.includes(entry.status), entry.id);
    assert.ok(entry.sources.length >= 2, `${entry.id} needs two sources`);
    for (const [label, href] of entry.sources) {
      assert.ok(label.length > 3, entry.id);
      assert.equal(new URL(href).protocol, "https:", `${entry.id}: ${href}`);
      assert.doesNotMatch(href, /wikipedia\.org/, `${entry.id}: Wikipedia is not a source here`);
    }
  }
});

test("delivered and cancelled promises carry the date it happened", () => {
  for (const entry of trackedPromises) {
    if (["on_time", "late_delivered", "cancelled"].includes(entry.status)) assert.match(entry.outcomeDate ?? "", /^\d{4}-\d{2}-\d{2}$/, entry.id);
    if (entry.status === "on_time") assert.ok(entry.outcomeDate <= entry.due, `${entry.id} is not on time`);
    if (entry.status === "late_delivered") assert.ok(entry.outcomeDate > entry.due, `${entry.id} is not late`);
  }
});

test("day counts are computed, not typed", () => {
  const today = new Date("2026-12-08T12:00:00Z");
  const gta = trackedPromises.find((entry) => entry.id === "gta-6");
  assert.equal(daysLate(gta, today), 323);
  // Made up here, because every real promise may be decided one day.
  const open = { ...gta, status: "open", due: "2026-12-31", outcomeDate: undefined };
  assert.equal(daysLate(open, today), 0);
  assert.ok(daysLeft(open, today) > 0);
  const counts = promiseCounts();
  assert.equal(Object.values(counts).reduce((a, b) => a + b, 0), trackedPromises.length);
});

test("the headline numbers add up", async () => {
  const { promiseSummary, sortedPromises } = await import("../lib/promises.mjs");
  const s = promiseSummary(trackedPromises, new Date("2026-12-08T12:00:00Z"));
  assert.equal(s.onTime + s.lateShipped + s.notShipped, s.decided);
  assert.equal(s.decided + s.open, trackedPromises.length);
  if (s.open > 0) assert.equal(sortedPromises()[0].status, "open");
});

test("the headline still reads well when no promise is open", async () => {
  const { PROMISE_LABELS, promiseSummary } = await import("../lib/promises.mjs");
  const allDecided = trackedPromises.map((entry) => (entry.status === "open" ? { ...entry, status: "missed" } : entry));
  const s = promiseSummary(allDecided);
  assert.equal(s.open, 0);
  assert.doesNotMatch(PROMISE_LABELS.summary(s), /still open/);
  assert.match(PROMISE_LABELS.summary({ ...s, open: 1 }), /1 is still open/);
});

test("the 2026 verdict covers every promise due on 31 December 2026", async () => {
  const { PROMISE_LABELS, verdict2026 } = await import("../lib/promises.mjs");
  const v = verdict2026();
  assert.equal(v.length, trackedPromises.filter((entry) => entry.due === "2026-12-31").length);
  assert.ok(v.every((entry) => !/Result due/.test(entry.outcome)));
  assert.match(PROMISE_LABELS.verdictText(v), /^\d+ promises came due/);
});
