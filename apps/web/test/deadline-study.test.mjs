import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { badgeMarkdown, classifyMilestone, parseRepo, scoreMilestones } from "../lib/deadline-check.mjs";
import { DEADLINE_CSV, DEADLINE_LABELS as L, DEADLINE_STUDY as S } from "../lib/deadline-study.mjs";
import { COUNTED_ROUTES } from "../lib/metrics-routes.mjs";

const near = (a, b, tol = 0.15) => Math.abs(a - b) <= tol;
const pct = (a, b) => Math.round((1000 * a) / b) / 10;
const NOW = Date.parse("2026-12-09T00:00:00Z");

test("the study's figures add up", () => {
  const o = S.overall;
  assert.equal(o.onTime + o.late + o.openWithWork + o.doneNotClosed, S.milestones);
  assert.ok(near(pct(o.onTime, S.milestones), o.onTimePct));
  assert.ok(near(pct(o.late, S.milestones), o.latePct));
  assert.ok(near(pct(o.openWithWork, S.milestones), o.openWithWorkPct));
  assert.ok(near(pct(o.doneNotClosed, S.milestones), o.doneNotClosedPct));
  const i = S.issues;
  assert.equal(i.onTime + i.late + i.stillOpen, i.n);
  assert.ok(near(pct(i.onTime, i.n), i.onTimePct));
  for (const groups of [S.byWeekday, S.bySize, S.byKind]) {
    assert.equal(groups.reduce((sum, row) => sum + row[1], 0), S.milestones);
  }
  assert.ok(S.byYear.reduce((sum, row) => sum + row[1], 0) < S.milestones, "2026 and older dates are left out of the year table");
});

test("the CSV holds every milestone the page counts", () => {
  const lines = readFileSync(new URL(`../public${DEADLINE_CSV}`, import.meta.url), "utf8").trim().split("\n");
  assert.equal(lines[0], "repository,milestone,due_on,closed_at,state,open_issues,closed_issues,status");
  assert.equal(lines.length - 1, S.milestones);
  const counts = {};
  for (const line of lines.slice(1)) {
    const status = line.slice(line.lastIndexOf(",") + 1);
    counts[status] = (counts[status] || 0) + 1;
  }
  assert.deepEqual(counts, { on_time: S.overall.onTime, late: S.overall.late, open_with_work: S.overall.openWithWork, done_not_closed: S.overall.doneNotClosed });
});

test("the key findings quote the figures", () => {
  assert.match(L.key[0].figure, new RegExp(`^${S.overall.onTimePct}%$`));
  assert.match(L.key[2].text, new RegExp(`${S.byWeekday[4][2]}% of Friday`));
  assert.ok(S.byWeekday[4][1] === Math.max(...S.byWeekday.map((row) => row[1])), "Friday is the most common due day");
  assert.ok(`${L.metaTitle} · Zavqera`.length <= 70);
  assert.ok(L.metaDescription.length <= 160, `${L.metaDescription.length}`);
  assert.ok(L.method.length >= 5);
});

test("milestones are scored with the study's rules", () => {
  const base = { due_on: "2026-10-01T07:00:00Z", open_issues: 0, closed_issues: 3 };
  assert.equal(classifyMilestone({ ...base, state: "closed", closed_at: "2026-10-02T06:59:00Z" }, NOW), "on_time", "the whole due day counts");
  assert.equal(classifyMilestone({ ...base, state: "closed", closed_at: "2026-10-03T00:00:00Z" }, NOW), "late");
  assert.equal(classifyMilestone({ ...base, state: "open", open_issues: 2 }, NOW), "open_with_work");
  assert.equal(classifyMilestone({ ...base, state: "open" }, NOW), "done_not_closed");
  assert.equal(classifyMilestone({ ...base, due_on: "2026-12-05T00:00:00Z", state: "open" }, NOW), null, "less than a week past due");
  assert.equal(classifyMilestone({ ...base, closed_issues: 0, state: "open" }, NOW), null, "empty milestones are left out");
  assert.equal(classifyMilestone({ state: "open", open_issues: 1 }, NOW), null, "no due date");
  const score = scoreMilestones([
    { ...base, state: "closed", closed_at: "2026-10-01T12:00:00Z" },
    { ...base, state: "closed", closed_at: "2026-11-01T12:00:00Z" },
    { ...base, state: "open", open_issues: 1 },
    { state: "open" },
  ], NOW);
  assert.deepEqual(score, { on_time: 1, late: 1, open_with_work: 1, done_not_closed: 0, decided: 3, onTimePct: 33.3 });
});

test("repository names are read safely and the badge links back", () => {
  assert.equal(parseRepo("microsoft/vscode"), "microsoft/vscode");
  assert.equal(parseRepo(" https://github.com/vercel/next.js/ "), "vercel/next.js");
  assert.equal(parseRepo("https://github.com/a/b.git"), "a/b");
  for (const bad of ["", "vscode", "a/b/c", "../x/y", "https://evil.example/a/b", "a/b?x=1"]) assert.equal(parseRepo(bad), null, bad);
  assert.equal(badgeMarkdown("a/b", 16.4), "[![Deadlines met](https://img.shields.io/badge/deadlines%20met-16.4%25-yellow)](https://zavqera.com/deadlines?repo=a/b)");
});

test("the page is counted and in the sitemap", () => {
  assert.ok(COUNTED_ROUTES.includes("/deadlines"));
  assert.match(readFileSync(new URL("../app/sitemap.ts", import.meta.url), "utf8"), /"\/deadlines"/);
});
