import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { DATA_HUB, DATA_HUB_ENTRIES, DATA_HUB_PATH } from "../lib/data-hub.mjs";
import { DATA_ROUTES } from "../lib/data-reports.mjs";
import { STORY_ROUTES } from "../lib/data-stories.mjs";
import { LINK_TOOL_WORDS } from "../lib/link-tool-words.mjs";
import { COUNTED_ROUTES } from "../lib/metrics-routes.mjs";
import { PUBLIC_PAGES } from "../lib/public-cache.mjs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("every data report in English can be reached: footer, hub, report, and back", () => {
  const listed = DATA_HUB_ENTRIES.map((entry) => entry.href);
  for (const path of [...STORY_ROUTES, ...DATA_ROUTES.filter((route) => route.startsWith("/data/")), "/deadlines"]) assert.ok(listed.includes(path), path);
  for (const entry of DATA_HUB_ENTRIES) assert.ok(entry.title && /\d/.test(entry.figure) && entry.text, entry.href);
  assert.ok(COUNTED_ROUTES.includes(DATA_HUB_PATH));
  assert.ok(JSON.stringify(PUBLIC_PAGES).includes('"/data"') || PUBLIC_PAGES.some?.((page) => String(page.source ?? page) === DATA_HUB_PATH));
  assert.match(read("components/shell.tsx"), /href="\/data"/);
  for (const file of ["components/data-story.tsx", "components/data-report.tsx"]) assert.match(read(file), /DATA_HUB_PATH/);
  for (const file of ["app/sitemap.ts", "lib/share-cards.ts", "lib/llms-txt.mjs"]) assert.ok(read(file).includes('"/data"'), file);
  assert.ok(DATA_HUB.description.length <= 170 && DATA_HUB.metaTitle.length <= 62);
});

test("the home page leads to the three tools that are one link", () => {
  assert.match(read("app/page.tsx"), /<HomeLinkTools lang=\{language\} \/>/);
  for (const [lang, words] of Object.entries(LINK_TOOL_WORDS)) assert.ok(words.home.length === 2 && words.home[0].length <= 60, lang);
});

test("the pages a visitor reads call it a checklist, not a Mission", () => {
  for (const file of ["app/ai/page.tsx", "app/templates/page.tsx", "app/templates/[id]/page.tsx", "app/page.tsx", "app/tools/page.tsx"]) {
    assert.deepEqual([...read(file).matchAll(/"[^"\n]*\bMissions?\b[^"\n]*"/g)].map((match) => match[0]), [], file);
  }
});
