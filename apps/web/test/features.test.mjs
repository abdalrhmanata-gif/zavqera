import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { CALENDAR_LIMITS, subscribeLinks } from "../lib/plan-dates.mjs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const page = read("app/features/page.tsx");
const shell = read("components/shell.tsx");

test("a visitor's header names what a member has and never leads to a sign-in form", () => {
  const visitor = shell.slice(shell.indexOf("<NavMenu wide"), shell.indexOf("{signedIn && <NotificationBell />}"));
  const links = [...visitor.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
  assert.ok(links.length >= 12, `found ${links.length}`);
  assert.deepEqual(links.filter((href) => href.startsWith("/app") || href.startsWith("/auth")), []);
  for (const name of ["Calendar", "Notifications", "Opportunity Intelligence", "Templates", "Team and step owners"]) assert.ok(visitor.includes(`en="${name}"`), name);
});

test("every section the header opens exists on the features page", () => {
  for (const [, id] of shell.matchAll(/href="\/features#([a-z]+)"/g)) assert.ok(page.includes(`id: "${id}"`), id);
});

test("the features page states each plan's real numbers", () => {
  assert.deepEqual([CALENDAR_LIMITS.free, CALENDAR_LIMITS.plus, CALENDAR_LIMITS.pro, CALENDAR_LIMITS.scale], [1, 3, null, null]);
  assert.ok(page.includes("Free holds 1 checklist, Plus 3, Pro and Scale every one."));
  const pricing = read("app/pricing/page.tsx");
  for (const line of ["Repeating checklists: 1\"", "Repeating checklists: 3\"", "Repeating checklists: up to 100\""]) assert.ok(pricing.includes(line), line);
  assert.ok(page.includes("Free runs 1 repeating checklist, Plus 3, Pro and Scale up to 100."));
});

test("a work Outlook account gets its own address", () => {
  const links = subscribeLinks("https://zavqera.com/api/calendar/x.ics");
  assert.match(links.outlookWork, /^https:\/\/outlook\.office\.com\/calendar\/0\/addfromweb\?url=https%3A%2F%2Fzavqera\.com/);
  assert.match(read("components/calendar-connect.tsx"), /href=\{links\.outlookWork\}/);
});

test("a field on a touch screen is large enough that an iPhone does not zoom in", () => {
  assert.match(read("app/globals.css"), /@media \(pointer:coarse\) \{\s*input[^{]*textarea, select \{ font-size:16px !important; \}/);
});
