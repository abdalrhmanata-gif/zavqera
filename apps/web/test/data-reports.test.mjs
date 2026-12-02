import { test } from "node:test";
import assert from "node:assert/strict";
import { DATA_ROUTES, SMILEFJES, SMILEFJES_SOURCES, dataReports, smilefjesCsv } from "../lib/data-reports.mjs";
import { COUNTED_ROUTES } from "../lib/metrics-routes.mjs";
import { readFileSync } from "node:fs";

test("the figures agree with each other", () => {
  assert.equal(SMILEFJES.ordinary + SMILEFJES.followUps, SMILEFJES.inspections);
  const shares = SMILEFJES.resultShare.reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(shares - 100) <= 0.2, `result shares add to ${shares}`);
  const perYear = SMILEFJES.byYear.reduce((sum, row) => sum + row[1], 0);
  assert.equal(perYear, SMILEFJES.ordinary, "ordinary inspections per year add up");
  const since2022 = SMILEFJES.byYear.filter(([year]) => year >= 2022).reduce((sum, row) => sum + row[1], 0);
  assert.equal(since2022, SMILEFJES.since2022.ordinary);
  const osloSince2022 = SMILEFJES.osloByYear.reduce((sum, row) => sum + row[1], 0);
  assert.equal(osloSince2022, SMILEFJES.byTown.find(([town]) => town === "Oslo")[1]);
  for (const [town, n] of SMILEFJES.byTown) assert.ok(n >= 150, `${town} has too few inspections to compare`);
  const sorted = [...SMILEFJES.byTown].sort((a, b) => a[2] - b[2]);
  assert.deepEqual(SMILEFJES.byTown, sorted, "towns are listed from lowest to highest");
});

test("the pages quote the figures, not other numbers", () => {
  const nb = dataReports.find((r) => r.lang === "nb");
  const en = dataReports.find((r) => r.lang === "en");
  const oslo = SMILEFJES.byTown.find(([town]) => town === "Oslo")[2];
  assert.match(nb.key[0].figure, new RegExp(String(oslo).replace(".", ",")));
  assert.match(en.key[0].figure, new RegExp(String(oslo).replace(".", "\\.")));
  const premises = SMILEFJES.causes.find(([key]) => key === "premises")[1];
  assert.match(en.key[2].figure, new RegExp(String(premises).replace(".", "\\.")));
  assert.ok(SMILEFJES.afterBad.badAgain / SMILEFJES.afterSmile.bad >= 2.9, "\"3×\" holds");
});

test("every report has sources, limits, a short title and description", () => {
  for (const report of dataReports) {
    assert.ok(report.metaTitle.length <= 60, `${report.lang} metaTitle ${report.metaTitle.length}`);
    assert.ok(report.metaDescription.length <= 160, `${report.lang} metaDescription ${report.metaDescription.length}`);
    assert.ok(report.method.some((line) => /CC BY 4\.0/.test(line)));
    assert.ok(report.method.length >= 5);
    for (const key of Object.keys(SMILEFJES_SOURCES)) assert.ok(report.sourceLabels[key], `${report.lang} label for ${key}`);
  }
  for (const href of Object.values(SMILEFJES_SOURCES)) assert.match(href, /^https:\/\/(www\.)?(data\.norge\.no|smilefjes\.mattilsynet\.no|mattilsynet\.no|creativecommons\.org)\//);
});

test("no place is named: towns only", () => {
  const text = JSON.stringify(dataReports) + smilefjesCsv();
  for (const word of ["Restaurant ", "Pizza", " AS ", "orgnummer"]) assert.ok(!text.includes(word), `found ${word}`);
});

test("routes are counted and in the sitemap", () => {
  assert.deepEqual(DATA_ROUTES, ["/nb/data/smilefjes-statistikk", "/data/norway-restaurant-hygiene-inspections"]);
  for (const route of DATA_ROUTES) assert.ok(COUNTED_ROUTES.includes(route), route);
  const sitemap = readFileSync(new URL("../app/sitemap.ts", import.meta.url), "utf8");
  assert.match(sitemap, /dataReports\.map/);
});
