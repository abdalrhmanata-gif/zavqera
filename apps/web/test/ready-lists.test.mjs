import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { COUNTED_ROUTES } from "../lib/metrics-routes.mjs";
import { READY_LISTS, READY_PAGES, READY_PATH, readyCount, readyItems, readyListPath, readyPageBySlug } from "../lib/ready-lists.mjs";
import { listSource } from "../lib/live-list.mjs";
import { REPEATS, SHARED_LIMITS, SHARED_VIAS, addChanges, applyChanges, cleanText, isDone, tickChange } from "../lib/shared-list.mjs";
import { LIST_WORDS_BY_LANG } from "../lib/shared-list-words/index.mjs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("every ready list fits the shared list, and says nothing twice", () => {
  assert.equal(READY_LISTS.length, 8);
  assert.equal(new Set(READY_LISTS.map((list) => list.slug)).size, 8);
  for (const list of READY_LISTS) {
    const items = readyItems(list);
    assert.ok(items.length <= SHARED_LIMITS.items && list.title.length <= SHARED_LIMITS.title, list.slug);
    assert.equal(items.filter((item) => !item.head).length, readyCount(list));
    for (const { text, every } of items) {
      assert.equal(cleanText(text, SHARED_LIMITS.text), text);
      assert.ok(!every || REPEATS.includes(every), text);
    }
    const texts = items.filter((item) => !item.head).map((item) => item.text);
    assert.equal(new Set(texts).size, texts.length, list.slug);
    assert.notEqual(listSource(list.title, "ready"), "test");
  }
  assert.ok(SHARED_VIAS.includes("ready"));
});

test("a repeating task that is ticked is open again on its next date", () => {
  const today = "2027-01-09";
  const list = readyPageBySlug("house-cleaning-schedule");
  const start = applyChanges({ title: list.title, items: [], source: "ready", lang: "en" }, addChanges(readyItems(list).map((item) => (item.every ? { ...item, due: today } : item))));
  const tasks = start.items.filter((item) => !item.head);
  assert.ok(tasks.every((item) => item.every && item.due === today));
  const after = applyChanges(start, tasks.map((item) => tickChange(item, true, "", today)));
  const open = (day) => after.items.filter((item) => !item.head && !isDone(item, day)).map((item) => item.every);
  assert.deepEqual(open(today), []);
  assert.deepEqual([...new Set(open("2027-01-10"))], ["day"]);
  assert.deepEqual([...new Set(open("2027-01-16"))], ["day", "week"]);
  assert.deepEqual([...new Set(open("2027-02-09"))], ["day", "week", "month"]);
});

test("the pages are counted and in the sitemap, and their titles fit a search result", () => {
  assert.equal(READY_PAGES.length, 4);
  for (const path of [READY_PATH, ...READY_PAGES.map(readyListPath)]) assert.ok(COUNTED_ROUTES.includes(path), path);
  assert.match(read("../app/sitemap.ts"), /"\/ready-lists"[^\n]*[\s\S]*READY_PAGES\.map/);
  for (const { page, slug } of READY_PAGES) {
    assert.ok(page.metaTitle.length <= 60, page.metaTitle);
    assert.ok(page.metaDescription.length >= 110 && page.metaDescription.length <= 160, `${slug} ${page.metaDescription.length}`);
    assert.ok(page.questions.length >= 5);
  }
  for (const list of READY_LISTS.filter((item) => !item.page)) assert.equal(readyListPath(list), `/ready-lists#${list.slug}`);
  assert.ok(existsSync(new URL("../app/ready-lists/page.tsx", import.meta.url)));
});

test("the buttons the pages name are the ones on the list", () => {
  const W = LIST_WORDS_BY_LANG.en;
  const said = JSON.stringify(READY_PAGES.map((list) => list.page));
  for (const words of [W.copyTake, W.person, W.useAgain, W.print, W.turns]) assert.ok(said.includes(`“${words}”`), words);
});

test("the short addresses in the films open their lists, and their visits are counted", async () => {
  const config = read("../next.config.mjs");
  const { normaliseLinkSource } = await import("../lib/metrics-routes.mjs");
  for (const [short, slug] of [["clean", "house-cleaning-schedule"], ["pack", "travel-packing-list"]]) {
    const target = new RegExp(`source: "/${short}", destination: "([^"]+)"`).exec(config)?.[1];
    assert.ok(target, `zavqera.com/${short} is printed in a film and must keep working`);
    const url = new URL(target, "https://zavqera.com");
    const list = READY_LISTS.find((item) => item.slug === slug);
    assert.equal(`${url.pathname}${url.hash}`, readyListPath(list));
    assert.equal(normaliseLinkSource(url.searchParams.get("utm_source")), `utm.film-${short}`);
  }
});
