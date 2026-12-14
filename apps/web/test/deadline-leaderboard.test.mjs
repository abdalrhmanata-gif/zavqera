import { test } from "node:test";
import assert from "node:assert/strict";
import { LEADERBOARD, LEADERBOARD_LABELS as L, LEADERBOARD_SUMMARY as S, MIN_SCORED } from "../lib/deadline-leaderboard.mjs";
import { parseRepo } from "../lib/deadline-check.mjs";
import { COUNTED_ROUTES } from "../lib/metrics-routes.mjs";

test("every row adds up and is ranked by its on-time share", () => {
  assert.ok(LEADERBOARD.length >= 5);
  for (const row of LEADERBOARD) {
    assert.equal(row.onTime + row.late + row.openWithWork + row.doneNotClosed, row.scored, row.repo);
    assert.ok(row.scored >= MIN_SCORED, row.repo);
    assert.equal(parseRepo(row.repo), row.repo);
    assert.equal(row.onTimePct, Math.round((1000 * row.onTime) / row.scored) / 10);
    if (row.late === 0) assert.equal(row.medianLateDays, null, `${row.repo} has no late milestones`);
  }
  for (let i = 1; i < LEADERBOARD.length; i += 1) assert.ok(LEADERBOARD[i - 1].onTimePct >= LEADERBOARD[i].onTimePct);
  assert.equal(new Set(LEADERBOARD.map((row) => row.repo)).size, LEADERBOARD.length, "no project twice");
  assert.equal(S.milestones, LEADERBOARD.reduce((sum, row) => sum + row.scored, 0));
});

test("the page explains itself and can be re-checked", () => {
  assert.ok(`${L.metaTitle} · Zavqera`.length <= 70);
  assert.ok(L.metaDescription.length <= 160, `${L.metaDescription.length}`);
  assert.ok(L.fair.length >= 4);
  assert.match(L.recheckHref("a/b"), /^\/deadlines\?repo=a\/b&since=2023-01-01#check$/);
  assert.ok(COUNTED_ROUTES.includes("/deadlines/leaderboard"));
});
