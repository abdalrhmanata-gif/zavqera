import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ADJECTIVES, ANIMALS, GOAL_MAX, NAME_MAX, QUITS_LABELS as L, QUITS_PATH, QUIT_KINDS, board, inviteText, isDay, isRoomCode, localDay, makeKey, parseKey, playerGoal, playerName, privateLink, reminderCalendar, shareText, slowestDay, standing } from "../lib/who-quits-first.mjs";
import { COUNTED_ROUTES, normaliseLinkSource, normaliseRoute } from "../lib/metrics-routes.mjs";
import { umamiPageFor } from "../lib/umami.mjs";

const player = (extra = {}) => ({ id: 1, name: null, goal: null, kind: 1, adjective: 0, animal: 0, start: "2027-01-01", taps: 0, last: null, ...extra });
const SECRET = "ab".repeat(32);
const migration = readFileSync(new URL("../../../supabase/migrations/20261222140000_who_quits_first.sql", import.meta.url), "utf8");

test("two missed days are free and the third puts a player out", () => {
  assert.deepEqual(standing(player(), "2027-01-01"), { doneToday: false, missed: 0, passes: 2, out: false });
  assert.deepEqual(standing(player(), "2027-01-03"), { doneToday: false, missed: 2, passes: 0, out: false });
  assert.equal(standing(player(), "2027-01-04").out, true);
  // Missed days need not be in a row, and today is not missed while it lasts.
  assert.equal(standing(player({ taps: 5, last: "2027-01-07" }), "2027-01-07").missed, 2);
  assert.equal(standing(player({ taps: 5, last: "2027-01-07" }), "2027-01-08").missed, 2);
  assert.equal(standing(player({ taps: 5, last: "2027-01-07" }), "2027-01-09").out, true);
  assert.equal(standing(player({ taps: 31, last: "2027-01-31" }), "2027-02-01").missed, 0);
});

test("nobody else is shown as out while it is still evening where they live", () => {
  const now = new Date("2027-01-04T06:00:00Z");
  assert.equal(slowestDay(now), "2027-01-03");
  const rows = board([player({ id: 1 }), player({ id: 2 }), player({ id: 3, taps: 3, last: "2027-01-03" })], { meId: 1, today: "2027-01-04", slowest: slowestDay(now) });
  assert.deepEqual(rows.map((row) => [row.id, row.out, row.isMe]), [[3, false, false], [2, false, false], [1, true, true]]);
  assert.equal(rows[0].doneToday, false);
});

test("the lists match what the database allows", () => {
  assert.equal(QUIT_KINDS.length, 12);
  assert.equal(ADJECTIVES.length, 24);
  assert.equal(ANIMALS.length, 24);
  assert.equal(new Set(ANIMALS.map((animal) => animal.name)).size, 24);
  assert.match(migration, /kind between 0 and 11/);
  assert.match(migration, /adjective between 0 and 23/);
  assert.ok(migration.includes(`char_length(name) between 1 and ${NAME_MAX}`) && migration.includes(`char_length(goal) between 1 and ${GOAL_MAX}`));
  // Nothing about weight, food or alcohol.
  assert.doesNotMatch(QUIT_KINDS.map((kind) => kind.label).join(" "), /weight|diet|eat|calor|fast|sugar|alcohol|drink|smok/i);
});

test("the tables are closed and only the five functions are open", () => {
  assert.match(migration, /revoke all on private\.quit_players from public, anon, authenticated/);
  assert.equal((migration.match(/^grant execute/gm) ?? []).length, 5);
  assert.equal((migration.match(/^revoke all on function/gm) ?? []).length, 7);
});

test("a key opens one place in one room and never reaches a server or a shared text", () => {
  const key = makeKey(3, SECRET);
  assert.deepEqual(parseKey(key), { id: 3, secret: SECRET });
  for (const bad of ["", null, SECRET, `0.${SECRET}`, `3.${SECRET}x`, "3.zz"]) assert.equal(parseKey(bad), null);
  assert.equal(new URL(privateLink("abcdefghjk", key)).hash, `#${key}`);
  const texts = [shareText({ me: { ...player({ taps: 4 }), out: false }, still: 6, total: 10, code: "abcdefghjk", world: true }), inviteText({ goal: "Read", code: "abcdefghjk" })];
  for (const text of texts) assert.ok(!text.includes(SECRET));
  assert.ok(!texts[0].includes("abcdefghjk"));
  assert.equal(normaliseLinkSource("quits"), "utm.quits");
});

test("a room's address is never counted", () => {
  for (const path of ["", "/joined", "/tapped", "/shared"]) assert.ok(COUNTED_ROUTES.includes(QUITS_PATH + path));
  assert.equal(normaliseRoute(`${QUITS_PATH}/abcdefghjk`), "other");
  assert.equal(umamiPageFor(`${QUITS_PATH}/abcdefghjk`), null);
});

test("the reminder is a valid calendar file", () => {
  const file = reminderCalendar({ goal: "Read, then; write 📖 ".repeat(4), code: "abcdefghjk", key: makeKey(3, SECRET) }, { now: new Date(2026, 11, 22, 15) });
  assert.match(file, /DTSTART:20261222T200000\r\n/);
  assert.match(file, /RRULE:FREQ=DAILY;COUNT=30\r\n/);
  assert.match(file, /Read\\, then\\; write/);
  for (const line of file.split("\r\n")) assert.ok(Buffer.byteLength(line) <= 75, line);
  assert.ok(file.replace(/\r\n /g, "").includes(`#3.${SECRET}`));
});

test("names, codes, days and words", () => {
  assert.equal(playerName(player({ adjective: 1, animal: 2 })), "Sleepy Turtle");
  assert.equal(playerName(player({ name: "Kim" })), "Kim");
  assert.equal(playerGoal(player()), "Read 10 pages");
  assert.ok(isRoomCode("abcdefgh29") && !isRoomCode("ABCDEFGHJK") && !isRoomCode("card"));
  assert.ok(isDay("2027-01-01") && !isDay("2027-13-01") && !isDay("tomorrow"));
  assert.equal(localDay(new Date(2027, 0, 1, 0, 5)), "2027-01-01");
  assert.ok(L.metaTitle.length <= 70 && L.metaDescription.length <= 160, `${L.metaDescription.length}`);
  assert.equal(L.passesLeft.length, 3);
});
