import assert from "node:assert/strict";
import { test } from "node:test";
import { COUNTED_ROUTES, normaliseLinkSource } from "../lib/metrics-routes.mjs";
import { PAIRS_PER_DAY, PAIR_REST_DAYS, TOOK_LONGER_LABELS, TOOK_LONGER_START, dateOfNumber, daysTaken, friendScore, gameNumber, isFairPair, lengthText, longerIndex, pairKey, pairsOfDay, shareMessage, timedThings, tookLongerPath } from "../lib/took-longer.mjs";

const thing = (id) => timedThings.find((item) => item.id === id);

test("every length has two different sources, both languages and real dates", () => {
  assert.equal(new Set(timedThings.map((item) => item.id)).size, timedThings.length);
  for (const item of timedThings) {
    assert.equal(item.sources.length, 2, item.id);
    const hosts = item.sources.map(([name, url]) => { assert.ok(name && url.startsWith("https://"), item.id); return new URL(url).hostname; });
    assert.notEqual(hosts[0], hosts[1], item.id);
    for (const lang of ["en", "ar"]) assert.ok(item.name[lang] && item.what[lang], `${item.id} ${lang}`);
    assert.match(item.name.ar + item.what.ar, /[\u0600-\u06ff]/, item.id);
    assert.match(item.since, /^\d{4}-\d{2}-\d{2}$/);
    if (!item.days) for (const date of [item.from, item.to]) assert.match(date, /^\d{4}(-\d{2}(-\d{2})?)?$/, item.id);
    assert.ok(daysTaken(item) > 0, item.id);
  }
});

test("lengths read well in both languages", () => {
  assert.equal(lengthText(thing("eiffel-tower")), "2 years, 2 months");
  assert.equal(lengthText(thing("eiffel-tower"), "ar"), "سنتان وشهران");
  assert.equal(lengthText(thing("titanic")), "3 years");
  assert.equal(lengthText(thing("nellie-bly")), "72 days");
  assert.equal(lengthText(thing("cyberpunk-2077")), "about 8 years");
  assert.equal(lengthText(thing("elephant-pregnancy")), "about 1 year, 10 months");
  assert.equal(lengthText(thing("grand-egyptian-museum")), "about 23 years");
  for (const item of timedThings) {
    assert.doesNotMatch(lengthText(item), /\b12 months|undefined|NaN|^$/, item.id);
    assert.doesNotMatch(lengthText(item, "ar"), /undefined|NaN|^$/, item.id);
  }
});

test("every day of the first year has seven fair pairs, and no pair comes back early", () => {
  const seen = [];
  for (let number = 1; number <= 365; number += 1) {
    const pairs = pairsOfDay(number);
    assert.equal(pairs.length, PAIRS_PER_DAY, `day ${number}`);
    const ids = pairs.flat().map((item) => item.id);
    assert.equal(new Set(ids).size, ids.length, `day ${number} repeats a thing`);
    const keys = pairs.map(([a, b]) => { assert.ok(isFairPair(a, b), `${a.id}/${b.id}`); return pairKey(a, b); });
    for (const key of keys) assert.ok(!seen.slice(-PAIR_REST_DAYS).flat().includes(key), `day ${number} ${key}`);
    seen.push(keys);
  }
  assert.deepEqual(pairsOfDay(9), pairsOfDay(9));
});

test("the longer one is named correctly even when a date is approximate", () => {
  assert.equal(longerIndex([thing("eiffel-tower"), thing("gta-6")]), 1);
  assert.equal(longerIndex([thing("sydney-opera"), thing("friends")]), 0);
  assert.equal(isFairPair(thing("cyberpunk-2077"), thing("metroid-prime-4")), false);
});

test("the day follows the player's calendar and never goes below 1", () => {
  assert.equal(dateOfNumber(1), TOOK_LONGER_START);
  assert.equal(gameNumber(new Date(2026, 11, 20, 12)), 1);
  assert.equal(gameNumber(new Date(2026, 11, 22, 0, 1)), 1);
  assert.equal(gameNumber(new Date(2026, 11, 22, 23, 59)), 1);
  assert.equal(gameNumber(new Date(2026, 11, 23, 0, 1)), 2);
  assert.equal(gameNumber(new Date(2027, 0, 1, 9)), 11);
});

test("a shared score gives nothing away and is counted", () => {
  const results = [true, true, false, true, false, true, true];
  assert.equal(shareMessage({ number: 3, results }), "Took Longer #3 5/7\n✅✅❌✅❌✅✅\nhttps://zavqera.com/took-longer?f=5&utm_source=took-longer");
  assert.match(shareMessage({ number: 3, results, lang: "ar" }), /zavqera\.com\/ar\/took-longer\?f=5/);
  assert.equal(normaliseLinkSource("took-longer"), "utm.took-longer");
  for (const path of [tookLongerPath("en"), tookLongerPath("ar"), "/took-longer/finished", "/took-longer/shared"]) assert.ok(COUNTED_ROUTES.includes(path), path);
  assert.equal(friendScore("5"), 5);
  for (const bad of ["8", "-1", "5x", "", null, undefined]) assert.equal(friendScore(bad), null);
});

test("both languages say the same things and fit a search result", () => {
  assert.deepEqual(Object.keys(TOOK_LONGER_LABELS.en), Object.keys(TOOK_LONGER_LABELS.ar));
  for (const L of Object.values(TOOK_LONGER_LABELS)) {
    assert.equal(L.results.length, PAIRS_PER_DAY + 1);
    assert.ok(L.metaTitle.length <= 70, `${L.metaTitle.length}`);
    assert.ok(L.metaDescription.length <= 160, `${L.metaDescription.length}`);
  }
});

test("the game can be reached from every page and from the free tools", async () => {
  const { readFile } = await import("node:fs/promises");
  const read = (file) => readFile(new URL(`../${file}`, import.meta.url), "utf8");
  assert.match(await read("components/shell.tsx"), /<Link href=\{gameHref\}/);
  assert.match(await read("app/layout.tsx"), /gameHref=\{tookLongerPath\(/);
  assert.match(await read("app/tools/page.tsx"), /href: "\/took-longer"/);
});
