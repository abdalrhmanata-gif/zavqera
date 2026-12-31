import { test } from "node:test";
import assert from "node:assert/strict";
import { GOAL_MAX, RESOLUTION_KINDS, RESOLUTION_LABELS as L, RESOLUTION_YEAR, cleanText, readReceipt, receiptNumber, receiptQuery, resolutionAsPlan, resolutionCalendar, resolutionPlan } from "../lib/resolutions.mjs";
import { parsePastedPlan } from "../lib/pasted-plan.mjs";

test("every kind has 12 monthly check-ins ending on the last day of each month", () => {
  assert.ok(RESOLUTION_KINDS.length >= 10);
  for (const kind of RESOLUTION_KINDS) {
    const plan = resolutionPlan(kind.id);
    assert.equal(plan.length, 12, kind.id);
    assert.equal(plan[0].due, `${RESOLUTION_YEAR}-01-31`);
    assert.equal(plan[1].due, `${RESOLUTION_YEAR}-02-28`);
    assert.equal(plan[11].due, `${RESOLUTION_YEAR}-12-31`);
    for (const row of plan) { assert.ok(row.step.length > 5 && row.proof.length > 3, kind.id); }
  }
});

test("shared links carry only cleaned text and read back the same receipt", () => {
  const query = receiptQuery({ goal: "  Run a <b>marathon</b>\n now ", kind: "fitness", name: "Ana" });
  const back = readReceipt(new URLSearchParams(query));
  assert.deepEqual(back, { goal: "Run a b marathon /b now", kind: "fitness", name: "Ana" });
  assert.equal(readReceipt(new URLSearchParams("k=fitness")), null);
  assert.equal(readReceipt({ g: "x".repeat(200), k: "nope" }).goal.length, GOAL_MAX);
  assert.equal(readReceipt({ g: "Save", k: "nope" }).kind, "fitness");
  assert.equal(receiptNumber("Save $5,000", "Ana"), receiptNumber("save $5,000", "ana"));
  assert.match(receiptNumber("x"), /^\d{6}$/);
  assert.equal(cleanText("a\u0000b", 10), "a b");
});

test("the plan hands over to ZAVQERA and the calendar has 12 check-ins", () => {
  const parsed = parsePastedPlan(resolutionAsPlan({ goal: "Read 24 books", kind: "read" }));
  assert.ok(parsed);
  const ics = resolutionCalendar({ goal: "Read 24 books", kind: "read", name: "" }, { now: new Date("2026-12-20T00:00:00Z") });
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 12);
  assert.match(ics, /DTSTART;VALUE=DATE:20270131/);
  assert.match(ics, /DTEND;VALUE=DATE:20280101/);
  for (const line of ics.split("\r\n")) assert.ok(line.length <= 75, line);
});

test("the page explains itself", () => {
  assert.ok(`${L.metaTitle} · Zavqera`.length <= 70, `${L.metaTitle.length}`);
  assert.ok(L.metaDescription.length <= 160, `${L.metaDescription.length}`);
  assert.match(L.shareText("Run", 2027), /2027/);
});

test("the New Year pages lead to our plugin in ChatGPT, and the press is counted", async () => {
  const { readFileSync } = await import("node:fs");
  const { normaliseRoute } = await import("../lib/metrics-routes.mjs");
  for (const page of ["resolutions", "who-quits-first"]) {
    assert.match(readFileSync(new URL(`../app/${page}/page.tsx`, import.meta.url), "utf8"), /<ResolutionChatGpt \/>/);
  }
  assert.match(L.chatgptAsk, /ZAVQERA checklist link/);
  assert.equal(normaliseRoute("/resolutions/chatgpt"), "/resolutions/chatgpt");
});
