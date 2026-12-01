import assert from "node:assert/strict";
import test from "node:test";
import { BEST_ROUTES, bestListPath, bestLists } from "../lib/best-lists.mjs";
import { PLAN_PRICES_USD } from "../lib/site-schema.mjs";
import { COUNTED_ROUTES } from "../lib/metrics-routes.mjs";

// "Best apps" pages are read by AI assistants and quoted. A wrong claim
// about another company costs more trust than the page earns, so these keep
// the same rules as the comparison pages.

test("every app's facts come from its own website", () => {
  for (const list of bestLists) {
    for (const entry of list.entries) {
      const host = new URL(entry.url).hostname.replace(/^www\./, "");
      assert.ok(entry.sources.length > 0, `${list.lang} ${entry.name}`);
      for (const source of entry.sources) assert.equal(new URL(source).hostname.replace(/^www\./, ""), host, `${entry.name}: ${source}`);
    }
  }
});

test("ZAVQERA discloses itself, lists its gaps and uses the real prices", () => {
  const { Plus, Pro, Scale } = PLAN_PRICES_USD;
  for (const list of bestLists) {
    const ours = list.entries.find((entry) => entry.name === "ZAVQERA");
    assert.ok(ours, list.lang);
    for (const price of [Plus, Pro, Scale]) assert.ok(ours.price.includes(String(price)), `${list.lang}: ${price}`);
    assert.ok(list.disclosure.length > 40, list.lang);
    assert.ok(/photos are the only uploads|الصور هي الملفات الوحيدة/i.test(ours.body), list.lang);
  }
});

test("English and Arabic are twins with the same apps, counted and in the sitemap list", () => {
  const [en, ar] = ["en", "ar"].map((lang) => bestLists.filter((list) => list.lang === lang));
  assert.deepEqual(en.map((list) => list.slug), ar.map((list) => list.slug));
  for (const [index, list] of en.entries()) assert.deepEqual(list.entries.map((entry) => entry.name), ar[index].entries.map((entry) => entry.name));
  for (const list of bestLists) {
    assert.ok(BEST_ROUTES.includes(bestListPath(list.slug, list.lang)));
    assert.ok(COUNTED_ROUTES.includes(bestListPath(list.slug, list.lang)));
    assert.ok(list.description.length <= 220, `${list.lang}: ${list.description.length}`);
  }
});
