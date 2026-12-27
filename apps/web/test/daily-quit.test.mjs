import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";
import { HEADLINE_DAYS, MONTH_NAMES, PAPER_ADDRESS, QUIT_CHAT_URL, QUIT_EXAMPLES, QUIT_LABELS as L, QUIT_PATH, QUIT_PROMPT, dayCode, dayFromCode, dayOf, monthLength, quitShareText } from "../lib/daily-quit.mjs";
import { COUNTED_ROUTES, normaliseRoute } from "../lib/metrics-routes.mjs";
import { LAST_DAY, dateText } from "../lib/slap-the-quit.mjs";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("the request asks for the paper, prints our address in plain sight and stays kind", () => {
  assert.ok(QUIT_PROMPT.includes(PAPER_ADDRESS));
  assert.equal(PAPER_ADDRESS, `zavqera.com${QUIT_PATH}`);
  for (const word of ["no weekday", "without my face", "health, weight, money, family and names", "the language I usually use"]) assert.ok(QUIT_PROMPT.includes(word), word);
  const url = new URL(QUIT_CHAT_URL);
  assert.equal(url.host, "chatgpt.com");
  assert.equal(url.searchParams.get("q"), QUIT_PROMPT);
  assert.ok(QUIT_CHAT_URL.length < 2000);
});

test("a date in an address is a day of 2027 and nothing else", () => {
  for (let day = 0; day <= LAST_DAY; day += 1) assert.equal(dayFromCode(dayCode(day)), day);
  assert.equal(dayCode(13), "01-14");
  for (const bad of ["02-29", "13-01", "00-10", "1-14", "01-14x", "paper", "", null, undefined]) assert.equal(dayFromCode(bad), null);
  assert.equal(MONTH_NAMES.length, 12);
  assert.equal(MONTH_NAMES.reduce((sum, _, month) => sum + monthLength(month), 0), 365);
  assert.equal(dateText(dayOf(1, 28)), "February 28");
});

test("a sent date leads to that date, and every step is counted without the date", () => {
  assert.match(quitShareText(13), /January 14\. .*\nhttps:\/\/zavqera\.com\/quit\/01-14$/);
  assert.equal(normaliseRoute("/quit/01-14"), "/quit/date");
  assert.equal(normaliseRoute("/quit/anything"), "other");
  for (const moment of ["", "/date", "/chatgpt", "/copied", "/shared"]) assert.ok(COUNTED_ROUTES.includes(`${QUIT_PATH}${moment}`), moment);
});

test("the words fit a search result, the headline stops, and the papers are small and there", async () => {
  assert.ok(L.metaTitle.length <= 60, `${L.metaTitle.length}`);
  assert.ok(L.metaDescription.length <= 160, `${L.metaDescription.length}`);
  // What moves by itself must end within five seconds.
  const turning = HEADLINE_DAYS.slice(1).reduce((sum, _, turn) => sum + 160 + turn * 75, 0);
  assert.ok(turning < 5000, `${turning}`);
  for (const item of QUIT_EXAMPLES) {
    assert.ok(item.alt.includes(PAPER_ADDRESS));
    assert.ok((await stat(new URL(`../public/daily-quit/${item.file}`, import.meta.url))).size < 130_000, item.file);
  }
});

test("visitors can find it, and the card's font travels with its function", async () => {
  assert.match(await read("app/tools/page.tsx"), /href: "\/quit"/);
  assert.match(await read("components/shell.tsx"), /href="\/quit"/);
  assert.match(await read("app/sitemap.ts"), /"\/quit"/);
  assert.match(await read("next.config.mjs"), /"\/quit\/card\/\[date\]": \["\.\/lib\/card-fonts\/gloock/);
});
