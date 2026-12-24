import { test } from "node:test";
import assert from "node:assert/strict";
import { stat, readFile } from "node:fs/promises";
import { LAST_DAY, QUITTERS_DAY, SLAP_LABELS as L, SLAP_PATH, THINGS, createGame, dateParts, dateText, dayAt, friendDay, maxHands, reachTime, resultLine, shareMessage, spawnEvery } from "../lib/slap-the-quit.mjs";
import { COUNTED_ROUTES, normaliseLinkSource } from "../lib/metrics-routes.mjs";

const read = (file) => readFile(new URL(`../${file}`, import.meta.url), "utf8");

/** The same row of numbers every time, so a failure can be repeated. */
function dice(seed) {
  let value = seed;
  return () => { value = (value * 1664525 + 1013904223) % 4294967296; return value / 4294967296; };
}

/** Looks, takes a moment, moves the hand, and misses now and then. */
function play({ notice, move, miss }, seed) {
  const random = dice(seed);
  const game = createGame({ random });
  const luck = dice(seed + 77);
  const seen = new Map();
  let busy = 0;
  while (!game.over) {
    game.step(1 / 60);
    game.takeEvents();
    for (const hand of game.hands) if (!seen.has(hand.id)) seen.set(hand.id, game.time + notice * (0.7 + luck() * 0.7));
    if (game.time < busy) continue;
    const target = game.hands.filter((hand) => hand.kind !== "friend" && hand.phase !== "hit" && hand.reach > 0.12 && seen.get(hand.id) <= game.time)
      .sort((a, b) => Number(b.phase !== "in") - Number(a.phase !== "in") || b.reach - a.reach)[0];
    if (!target) continue;
    busy = game.time + move * (0.7 + luck() * 0.6);
    if (luck() > miss) game.slap(target.id);
  }
  return game;
}
const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

test("dates run from 1 January to 31 December and the year speeds up", () => {
  assert.equal(dateText(0), "January 1");
  assert.equal(dateText(QUITTERS_DAY), "January 8");
  assert.equal(dateText(31), "February 1");
  assert.equal(dateText(59), "March 1");
  assert.equal(dateText(LAST_DAY), "December 31");
  assert.equal(dateText(LAST_DAY + 50), "December 31");
  assert.deepEqual(dateParts(62.9), { month: 2, day: 4, name: "March" });
  let before = -1;
  for (let t = 0; t < 200; t += 1) { assert.ok(dayAt(t) >= before); before = dayAt(t); }
  assert.equal(dayAt(1000), LAST_DAY);
});

test("the hand gets quicker and never waits for the player", () => {
  for (let t = 0; t < 150; t += 5) {
    assert.ok(spawnEvery(t + 5) <= spawnEvery(t) && spawnEvery(t) >= 0.2);
    assert.ok(reachTime(t + 5) <= reachTime(t) && reachTime(t) >= 0.55);
    assert.ok(maxHands(t + 5) >= maxHands(t));
  }
});

test("doing nothing loses everything, one thing at a time, into the drawer", () => {
  const game = createGame({ random: dice(5) });
  const lost = [];
  while (!game.over) { game.step(1 / 60); lost.push(...game.takeEvents().filter((event) => event.type === "lost").map((event) => event.left)); }
  assert.equal(game.won, false);
  assert.equal(game.left(), 0);
  assert.equal(lost.at(-1), 0);
  assert.ok(game.time > 8 && game.time < 45, `${game.time}`);
});

test("a slow player lasts a while, a usual one longer, and few reach the end", () => {
  const seeds = Array.from({ length: 40 }, (_, k) => 1000 + k * 97);
  const slow = seeds.map((seed) => play({ notice: 0.75, move: 0.75, miss: 0.3 }, seed));
  const usual = seeds.map((seed) => play({ notice: 0.55, move: 0.55, miss: 0.18 }, seed));
  const slowTime = median(slow.map((game) => game.time));
  const usualTime = median(usual.map((game) => game.time));
  assert.ok(slowTime > 30 && slowTime < 65, `slow ${slowTime}`);
  assert.ok(usualTime > slowTime + 12 && usualTime < 110, `usual ${usualTime}`);
  assert.ok(usual.filter((game) => game.won).length <= 2);
  assert.ok(slow.every((game) => game.day > QUITTERS_DAY));
});

test("a slap saves what is already held, a glove needs two, a friend brings something back", () => {
  const game = createGame({ random: dice(9) });
  while (!game.hands.some((hand) => hand.phase === "grab" || hand.phase === "pull")) game.step(1 / 60);
  const held = game.hands.find((hand) => hand.phase === "grab" || hand.phase === "pull");
  assert.equal(game.slots[held.slot].state, "held");
  assert.equal(game.slap(held.id), "save");
  assert.equal(game.slots[held.slot].state, "home");
  assert.equal(game.slap(held.id), "nothing");

  const hand = { id: 900, slot: 0, phase: "in", time: 1, reach: 0.6, style: "plain", length: 2, side: 0.5, tilt: 0.5 };
  game.hands = [{ ...hand, kind: "glove", hits: 2 }];
  assert.equal(game.slap(900), "dent");
  assert.equal(game.slap(900), "slap");

  game.slots[0] = { state: "lost", since: 0, glad: 0 };
  game.hands = [{ ...hand, id: 901, kind: "friend", hits: 1 }];
  assert.equal(game.slap(901), "friend");
  assert.equal(game.slots[0].state, "lost");
  game.hands = [{ ...hand, id: 902, kind: "friend", hits: 1 }];
  for (let k = 0; k < 90; k += 1) game.step(1 / 60);
  assert.notEqual(game.slots[0].state, "lost");
});

test("a shared date is a challenge, is counted, and a made-up one is ignored", () => {
  assert.equal(shareMessage(62.7, false), "My New Year's resolutions lasted until March 4. 🖐️\nHow long will yours?\nhttps://zavqera.com/slap-the-quit?f=62&utm_source=slap-the-quit");
  assert.match(shareMessage(LAST_DAY, true), /December 31\. 👑/);
  assert.equal(normaliseLinkSource("slap-the-quit"), "utm.slap-the-quit");
  for (const path of [SLAP_PATH, `${SLAP_PATH}/finished`, `${SLAP_PATH}/shared`]) assert.ok(COUNTED_ROUTES.includes(path), path);
  assert.equal(friendDay("62"), 62);
  for (const bad of ["365", "-1", "6x", "", null, undefined]) assert.equal(friendDay(bad), null);
  for (const day of [3, 12, 60, 120, 200, 320]) assert.ok(resultLine(day, false));
});

test("the words fit a search result, and the pictures are small and there", async () => {
  assert.ok(L.metaTitle.length <= 60, `${L.metaTitle.length}`);
  assert.ok(L.metaDescription.length <= 160, `${L.metaDescription.length}`);
  assert.equal(THINGS.length, 8);
  for (const [file, most] of [["things.webp", 300_000], ["hands.webp", 90_000], ["card.jpg", 200_000]]) assert.ok((await stat(new URL(`../public/slap-the-quit/${file}`, import.meta.url))).size < most, file);
});

test("only the hand game may be shown by Bored Button", async () => {
  const config = await read("next.config.mjs");
  assert.match(config, /source: "\/slap-the-quit", headers: gameHeaders/);
  assert.equal(config.match(/boredbutton\.com/g).length, 2);
  assert.match(await read("app/tools/page.tsx"), /href: "\/slap-the-quit"/);
  assert.match(await read("components/shell.tsx"), /href="\/slap-the-quit"/);
});
