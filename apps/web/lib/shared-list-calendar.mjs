// An item with a date → one entry for the phone's calendar, which can remind
// where a web page cannot. A copy: changing the item later does not change it.

import { foldLine, icsText } from "./plan-dates.mjs";
import { addDays, sharedLink } from "./shared-list.mjs";

const RULES = { day: "FREQ=DAILY", weekday: "FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR", week: "FREQ=WEEKLY", month: "FREQ=MONTHLY", year: "FREQ=YEARLY" };

/** A month without a 31st takes its last day, as the list itself does; calendars would skip it. */
function rule(every, due) {
  const day = Number(due.slice(8));
  if (every !== "month" || day < 29) return RULES[every];
  return `FREQ=MONTHLY;BYMONTHDAY=${[28, 29, 30, 31].filter((one) => one <= day).join(",")};BYSETPOS=-1`;
}

export function itemCalendar(item, { title, code, now = new Date() }) {
  if (!item?.due || item.head) return null;
  const compact = (day) => day.replaceAll("-", "");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ZAVQERA//Shared list//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "BEGIN:VEVENT",
    `UID:${code}-${item.id}@zavqera.com`,
    `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d{3}/g, "")}`,
    `DTSTART;VALUE=DATE:${compact(item.due)}`,
    `DTEND;VALUE=DATE:${compact(addDays(item.due, 1))}`,
    ...(item.every ? [`RRULE:${rule(item.every, item.due)}`] : []),
    foldLine(`SUMMARY:${icsText(item.text)}`),
    foldLine(`DESCRIPTION:${icsText(`${title}: ${sharedLink(code)}`)}`),
    "TRANSP:TRANSPARENT",
    // Nine in the morning of that day, where the phone is.
    "BEGIN:VALARM", "ACTION:DISPLAY", foldLine(`DESCRIPTION:${icsText(item.text)}`), "TRIGGER:PT9H", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
}
