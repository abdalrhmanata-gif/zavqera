import assert from "node:assert/strict";
import test from "node:test";
import { CLOSE_STEPS, businessDaysAfter, closeAsPlan, closeCalendarIcs, closeSchedule } from "../lib/close-calendar.mjs";

test("business days skip weekends and roll into the next year", () => {
  // 1 Nov 2026 is a Sunday.
  assert.deepEqual(businessDaysAfter("2026-10", 3), ["2026-11-02", "2026-11-03", "2026-11-04"]);
  assert.deepEqual(businessDaysAfter("2026-12", 2), ["2027-01-01", "2027-01-04"]);
  assert.deepEqual(businessDaysAfter("2026-13", 2), []);
});

test("steps are spread in order over the close days, first on day 1, last on the final day", () => {
  const schedule = closeSchedule({ month: "2026-11", days: 5, steps: CLOSE_STEPS.en });
  assert.equal(schedule.length, 11);
  assert.equal(schedule[0].day, 1);
  assert.equal(schedule.at(-1).day, 5);
  for (let index = 1; index < schedule.length; index += 1) assert.ok(schedule[index].day >= schedule[index - 1].day);
  assert.ok(schedule.every((item) => ![0, 6].includes(new Date(`${item.date}T00:00:00Z`).getUTCDay())));
});

test("every language has the same eleven steps", () => {
  for (const steps of Object.values(CLOSE_STEPS)) assert.equal(steps.length, 11);
});

test("the calendar file is valid iCalendar with one event per step", () => {
  const schedule = closeSchedule({ month: "2026-11", days: 3, steps: ["Bank, cards; loans", "Lock"] });
  const ics = closeCalendarIcs(schedule, { month: "2026-11", now: new Date("2026-12-08T00:00:00Z") });
  assert.match(ics, /^BEGIN:VCALENDAR\r\n/);
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 2);
  assert.ok(ics.includes(String.raw`SUMMARY:Bank\, cards\; loans (BD1)`));
  assert.match(ics, /DTSTART;VALUE=DATE:20261201\r\nDTEND;VALUE=DATE:20261202/);
  assert.equal(closeAsPlan(schedule, "Close"), "# Close\n- Bank, cards; loans – 2026-12-01\n- Lock – 2026-12-02");
});
