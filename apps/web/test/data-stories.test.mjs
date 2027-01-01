import { test } from "node:test";
import assert from "node:assert/strict";
import { AI_TEST, CHICAGO, FDA, NYC, OSHA, SEC, STORY_ROUTES, dataStories } from "../lib/data-stories.mjs";
import { INSPECTION_PATH } from "../lib/failed-inspection.mjs";
import { COUNTED_ROUTES, CHECKLIST_SLUGS } from "../lib/metrics-routes.mjs";

const near = (a, b, tol = 0.15) => Math.abs(a - b) <= tol;
const pct = (a, b) => Math.round((1000 * a) / b) / 10;

test("NYC figures agree with each other", () => {
  const { A, B, C, pending } = NYC.current;
  assert.equal(A + B + C + pending, NYC.graded);
  assert.equal(B + C, NYC.shownBC);
  assert.equal(NYC.pendingBC.bRange + NYC.pendingBC.cRange, NYC.pendingBC.total);
  assert.ok(near(pct(NYC.pendingBC.total, NYC.pendingBC.total + NYC.shownBC), NYC.pendingShareOfBC));
  assert.equal(NYC.boroughs.reduce((s, r) => s + r[1], 0), NYC.pendingBC.total);
  for (const [b, p, s, share] of NYC.boroughs) assert.ok(near(pct(p, p + s), share), b);
  assert.ok(near(NYC.initial.under14 + NYC.initial.bRange + NYC.initial.cRange, 100, 0.2));
  assert.ok(near(pct(NYC.aOnReinspection.count, A), NYC.aOnReinspection.share));
});

test("Chicago figures agree with each other", () => {
  for (const key of ["routine", "complaint", "reinspection", "license"]) {
    const row = CHICAGO[key];
    assert.ok(near(row.pass + row.conditions + row.fail, 100, 0.2), key);
  }
  assert.ok(near(pct(CHICAGO.routine.failCount, CHICAGO.routine.count), CHICAGO.routine.fail));
  assert.ok(near(pct(CHICAGO.pests.routineCount, CHICAGO.routine.count), CHICAGO.pests.routineShare));
  assert.ok(near(pct(CHICAGO.pests.failCount, CHICAGO.routine.failCount), CHICAGO.pests.shareOfFails));
});

test("OSHA figures agree with each other", () => {
  assert.equal(OSHA.byYear.reduce((s, r) => s + r[1], 0), OSHA.reports);
  assert.equal(OSHA.byYear.reduce((s, r) => s + r[2], 0), OSHA.amputations);
  assert.ok(near(OSHA.amputations / OSHA.days, OSHA.perDay, 0.05));
  assert.ok(near(pct(OSHA.fingers.count, OSHA.amputations), OSHA.fingers.share));
  assert.equal(OSHA.byYear[0][3], 37.7, "2015 matches OSHA's published 38%");
});

test("every story has limits, sources, a short title and a real checklist link", () => {
  for (const story of dataStories) {
    assert.ok(`${story.metaTitle} · Zavqera`.length <= 70, `${story.slug} title ${story.metaTitle.length}`);
    assert.ok(story.metaDescription.length <= 160, `${story.slug} description ${story.metaDescription.length}`);
    assert.ok(story.method.length >= 5, story.slug);
    assert.ok(story.sources.length >= 2, story.slug);
    for (const [, href] of story.sources) assert.match(href, /^https:\/\/(www\.|a816-health\.)?(nyc\.gov|data\.cityofnewyork\.us|codelibrary\.amlegal\.com|data\.cityofchicago\.org|osha\.gov|datadashboard\.fda\.gov|fda\.gov|efts\.sec\.gov|chatgpt\.com|claude\.ai|gemini\.google\.com)\//, href);
    const slug = story.cta.href.replace("/checklists/", "");
    assert.ok(["/try", INSPECTION_PATH].includes(story.cta.href) || CHECKLIST_SLUGS.includes(slug), `${story.slug} links to ${story.cta.href}`);
  }
});

test("no business is named and no cuisine is compared", () => {
  const text = JSON.stringify(dataStories).toLowerCase();
  for (const word of ["cuisine is", "chinese", "mexican", "italian", "indian", " inc.", " llc", "dba"]) assert.ok(!text.includes(word), word);
});

test("routes are counted", () => {
  assert.deepEqual(STORY_ROUTES, ["/data/proof-gap-report-2026", "/data/ai-plans-accountability-test", "/data/nyc-restaurant-grade-pending", "/data/chicago-restaurant-inspections", "/data/workplace-amputations-osha"]);
  for (const route of STORY_ROUTES) assert.ok(COUNTED_ROUTES.includes(route), route);
});

test("Proof Gap figures agree with each other", () => {
  assert.equal(FDA.byYear.reduce((s, r) => s + r[1], 0), FDA.citations);
  assert.ok(near(pct(FDA.proofGap, FDA.citations), FDA.proofGapShare));
  assert.ok(near(pct(FDA.inspectionsWithGap, FDA.inspections), FDA.inspectionShare));
  for (const [term, n, share] of SEC.terms) assert.ok(near(pct(n, SEC.companies), share), term);
  assert.ok(!SEC.terms.some(([t]) => /documentation/.test(t)), "documentation is too common to report");
});

test("AI test counts match the page", () => {
  const count = (round, i) => Object.values(AI_TEST[round]).flat().filter((f) => f[i]).length;
  assert.equal(count("plain", 2), 0, "no plain plan had proof per step");
  assert.equal(count("plain", 0), 2);
  assert.equal(count("plain", 1), 2);
  for (const i of [0, 1, 2]) assert.equal(count("explicit", i), 9);
  const ai = dataStories.find((s) => s.slug === "ai-plans-accountability-test");
  assert.match(ai.key[0].figure, /^0 of 9$/);
  assert.ok(ai.method.some((l) => /Claude, one of the assistants tested/.test(l)), "conflict of interest stated");
});
