import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { COUNTED_ROUTES } from "../lib/metrics-routes.mjs";
import { CHATGPT_NEED_PATH, NEED_PAGES, PHOTO_NEED_PATH, needPage } from "../lib/need-pages.mjs";
import { PASTE_MAX_STEPS } from "../lib/pasted-plan.mjs";
import { PLAN_PRICES_USD } from "../lib/site-schema.mjs";
import { checklistBySlug } from "../lib/checklists.mjs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("each need has a page that can be found, counted and shared", () => {
  assert.deepEqual(NEED_PAGES.map((page) => page.path), [CHATGPT_NEED_PATH, PHOTO_NEED_PATH]);
  for (const page of NEED_PAGES) {
    assert.ok(existsSync(new URL(`../app${page.path}/page.tsx`, import.meta.url)));
    assert.ok(COUNTED_ROUTES.includes(page.path));
    for (const file of ["../app/sitemap.ts", "../lib/share-cards.ts", "../lib/llms-txt.mjs", "../lib/public-cache.mjs", "../components/shell.tsx"]) assert.ok(read(file).includes(page.path), `${file} ${page.path}`);
    assert.ok(page.metaTitle.length <= 50 && page.metaDescription.length <= 160, page.path);
    for (const row of page.rows ?? []) assert.equal(row.length, page.columns.length);
    for (const [, href] of page.links) if (href.startsWith("/checklists/")) assert.ok(checklistBySlug(href.slice("/checklists/".length)), href);
  }
  assert.equal(needPage("/nope"), undefined);
});

test("the pages promise only what the product does, and say what it does not do", () => {
  for (const page of NEED_PAGES) {
    for (const price of Object.values(PLAN_PRICES_USD).filter(Boolean)) assert.ok(page.price.includes(`$${price}`));
    assert.ok(page.limits.length >= 4);
    assert.doesNotMatch(JSON.stringify({ ...page, links: [] }), /\b(best|number one|leading|trusted by|guarantee)\b/i);
  }
  assert.ok(needPage(CHATGPT_NEED_PATH).limits[0].includes(String(PASTE_MAX_STEPS)));
  const guests = read("../../../supabase/migrations/20261201170000_proof_reports_and_guest_steps.sql");
  assert.match(guests, />= 20 then/);
  assert.match(guests, /interval '30 days'/);
  const photo = JSON.stringify(needPage(PHOTO_NEED_PATH));
  for (const words of [/up to 20 a day/, /works for 30 days/, /does not force a photo/, /One photo for each step/]) assert.match(photo, words);
  assert.match(read("../app/pricing/page.tsx"), /Send your client a proof report/);
});
