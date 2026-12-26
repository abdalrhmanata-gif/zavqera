import assert from "node:assert/strict";
import test from "node:test";
import { BEST_ROUTES, bestListPath, bestLists } from "../lib/best-lists.mjs";
import { PLAN_PRICES_USD } from "../lib/site-schema.mjs";
import { COUNTED_ROUTES } from "../lib/metrics-routes.mjs";
import { LIST_WORDS_BY_LANG } from "../lib/shared-list-words/index.mjs";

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
    assert.match(list.disclosure, /not neutral|لسنا محايدين/, list.slug);
    if (list.slug !== "apps-to-turn-chatgpt-plans-into-team-checklists") { assert.match(ours.body, /Gaps: /); continue; }
    for (const price of [Plus, Pro, Scale]) assert.ok(ours.price.includes(String(price)), `${list.lang}: ${price}`);
    assert.ok(list.disclosure.length > 40, list.lang);
    assert.ok(/photos are the only uploads|الصور هي الملفات الوحيدة/i.test(ours.body), list.lang);
  }
});

test("an Arabic page has an English twin with the same apps, and every page is counted and in the sitemap list", () => {
  for (const list of bestLists.filter(({ lang }) => lang === "ar")) {
    const twin = bestLists.find(({ slug, lang }) => slug === list.slug && lang === "en");
    assert.deepEqual(list.entries.map((entry) => entry.name), twin?.entries.map((entry) => entry.name));
  }
  for (const list of bestLists) {
    assert.ok(BEST_ROUTES.includes(bestListPath(list.slug, list.lang)));
    assert.ok(COUNTED_ROUTES.includes(bestListPath(list.slug, list.lang)));
    assert.match(list.checked, /^20\d\d-\d\d-\d\d$/);
    assert.ok(list.title.startsWith(`${list.entries.length} `) || list.title.includes(String(list.entries.length)), list.title);
    assert.ok(list.description.length <= 220, `${list.lang}: ${list.description.length}`);
  }
});

test("what the list of shared lists says about ours is what ours does", () => {
  const list = bestLists.find(({ slug }) => slug === "shared-lists-no-sign-up");
  const ours = list.entries[0];
  assert.match(ours.body, new RegExp(`${Object.keys(LIST_WORDS_BY_LANG).length} languages`));
  assert.match(LIST_WORDS_BY_LANG.en.whoSees, /a year after the last change/);
  assert.match(ours.proof, /^A year after the last change/);
  assert.ok(list.metaTitle.length <= 60, String(list.metaTitle.length));
});
