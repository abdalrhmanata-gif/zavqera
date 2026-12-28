import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { COUNTED_ROUTES } from "../lib/metrics-routes.mjs";
import { POWER_UP_URL, TRELLO_FREE as W, TRELLO_FREE_PATH } from "../lib/trello-free.mjs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("the Trello page can be found, counted and shared", () => {
  assert.ok(COUNTED_ROUTES.includes(TRELLO_FREE_PATH));
  for (const file of ["../app/sitemap.ts", "../lib/share-cards.ts", "../lib/llms-txt.mjs", "../lib/public-cache.mjs", "../app/tools/page.tsx"]) assert.ok(read(file).includes(TRELLO_FREE_PATH), file);
  assert.ok(W.metaDescription.length <= 160 && W.metaTitle.length <= 60);
});

test("it cites Trello's own pages, and every row fills the table", () => {
  for (const [, url] of W.sources) assert.match(url, /^https:\/\/(trello\.com|support\.atlassian\.com)\//);
  for (const row of W.rows) assert.equal(row.length, W.columns.length);
  for (const picture of W.pictures) assert.ok(existsSync(new URL(`../public${picture.src}`, import.meta.url)));
});

test("the install link, once set, goes to Trello", () => {
  assert.ok(POWER_UP_URL === "" || POWER_UP_URL.startsWith("https://trello.com/power-ups/"));
  for (const board of W.boards) assert.match(board.url, /^https:\/\/trello\.com\/b\/[A-Za-z0-9]{8}\/[a-z0-9-]+$/);
});
