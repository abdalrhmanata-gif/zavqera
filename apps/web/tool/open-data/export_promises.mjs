// Builds the public "big-tech-promises" open-data repository from the site's own data.
// Run from apps/web:  node tool/open-data/export_promises.mjs <output-dir>
// Writes data/*.json, data/*.csv, README.md and LICENSE (CC BY 4.0 notice).
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { trackedPromises, PROMISES_CHECKED, promiseSummary } from "../../lib/promises.mjs";
import { elonPromises, elonRow, elonSummary, ELON_CHECKED } from "../../lib/elon-time.mjs";
import { PROMISES_2027, RECEIPTS_CHECKED } from "../../lib/receipts-2027.mjs";

const out = process.argv[2];
if (!out) throw new Error("usage: node tool/open-data/export_promises.mjs <output-dir>");
mkdirSync(join(out, "data"), { recursive: true });

const UTM = "utm_source=github&utm_medium=open-data";
const csvCell = (v) => {
  const s = v == null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
function writeBoth(name, rows, columns) {
  writeFileSync(join(out, "data", `${name}.json`), JSON.stringify(rows, null, 2) + "\n");
  const lines = [columns.join(","), ...rows.map((r) => columns.map((c) => csvCell(r[c])).join(","))];
  writeFileSync(join(out, "data", `${name}.csv`), lines.join("\n") + "\n");
}
const sourcesOf = (entry) => (entry.sources ?? []).map(([label, url]) => ({ label, url }));
const flatSources = (entry) => sourcesOf(entry).map((s) => s.url).join(" | ");

// 1. Promise Tracker
const promises = trackedPromises.map((p) => ({
  id: p.id, company: p.company, promise: p.title, promised: p.promised, due: p.due, status: p.status,
  outcome: p.outcome ?? "", outcome_date: p.outcomeDate ?? "", note: p.note ?? "", sources: sourcesOf(p),
}));
writeBoth("promises", promises.map((p) => ({ ...p, sources: undefined, source_urls: flatSources({ sources: p.sources.map((s) => [s.label, s.url]) }) })),
  ["id", "company", "promise", "promised", "due", "status", "outcome", "outcome_date", "note", "source_urls"]);
writeFileSync(join(out, "data", "promises.json"), JSON.stringify(promises, null, 2) + "\n");

// 2. Elon Time
const elon = elonPromises.map((e) => {
  const row = elonRow(e);
  return { ...row, sources: sourcesOf(e) };
});
writeFileSync(join(out, "data", "elon-time.json"), JSON.stringify(elon, null, 2) + "\n");

// 3. 2027 Receipts
const receipts = PROMISES_2027.map((p) => ({ ...p, sources: sourcesOf(p) }));
writeFileSync(join(out, "data", "promises-2027.json"), JSON.stringify(receipts, null, 2) + "\n");

const s = promiseSummary();
const e = elonSummary();
const companies = new Set(trackedPromises.map((p) => p.company)).size;
const readme = `# Big Tech Promises: dated public promises, tracked to the day

An open dataset of public product promises that companies attached to a date, and what actually happened, with two sources for every entry.

Maintained by [ZAVQERA](https://zavqera.com/promises?${UTM}). Live pages:
- Promise Tracker: https://zavqera.com/promises?${UTM}
- Elon Time: https://zavqera.com/promises/elon-time?${UTM}
- The 2027 Receipts: https://zavqera.com/promises/2027?${UTM}

## What's inside

| File | What | Checked |
|---|---|---|
| \`data/promises.json\` / \`.csv\` | ${trackedPromises.length} dated promises from ${companies} companies (Tesla, Apple, Google, Microsoft, Nintendo, Boeing, Nvidia and more), with status and outcome | ${PROMISES_CHECKED} |
| \`data/elon-time.json\` | Every dated Musk promise we could confirm with two sources, with its "Elon Time" multiplier | ${ELON_CHECKED} |
| \`data/promises-2027.json\` | Dated public promises for 2027, company-stated only | ${RECEIPTS_CHECKED} |

## Headline numbers (from this data)

- Promises whose date has passed: ${s.decided}. On time: ${s.onTime}. Delivered late: ${s.lateShipped} (median ${s.medianLateDays} days late). Not delivered: ${s.notShipped}. Still open: ${s.open}.
- Elon Time: median ${e.median}× across ${e.counted} Musk promises whose date has passed (${e.medianDelivered}× counting only the delivered ones); ${e.onTime} on time, ${e.notDelivered} not delivered yet.

## Rules

- Only promises a company or its leader made publicly, with a date (a day, month, quarter or year). Reports and leaks are excluded.
- Every entry has two independent sources.
- Status: \`on_time\`, \`late_delivered\`, \`late\`, \`missed\`, \`cancelled\`, \`open\`.
- No politicians: companies and products only.

## Corrections

Found a mistake or a dated promise we missed? Open an issue with two sources, or write to hello@zavqera.com. We correct within 24 hours.

## License

Data: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credit "ZAVQERA Promise Tracker (zavqera.com)".
`;
writeFileSync(join(out, "README.md"), readme);
writeFileSync(join(out, "LICENSE"), "The data in this repository is licensed under the Creative Commons Attribution 4.0 International License (CC BY 4.0).\nhttps://creativecommons.org/licenses/by/4.0/\n\nAttribution: ZAVQERA Promise Tracker (zavqera.com)\n");
console.log(JSON.stringify({ promises: promises.length, elon: elon.length, receipts: receipts.length, summary: s, elon_median: e.median, elon_counted: e.counted }));
