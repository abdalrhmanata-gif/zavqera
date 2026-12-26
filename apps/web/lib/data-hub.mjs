import { dataReportPath, dataReports } from "./data-reports.mjs";
import { dataStories } from "./data-stories.mjs";
import { DEADLINE_LABELS, DEADLINE_STUDY } from "./deadline-study.mjs";

// /data: every number we worked out ourselves, on one page. Until 26 Dec 2026
// no page of the site linked to the reports; they were found through a search
// or llms.txt only. In English, like the reports; titles and figures are theirs.

export const DATA_HUB_PATH = "/data";
export const DATA_HUB = Object.freeze({
  metaTitle: "Free data reports: inspections, injuries, deadlines, AI plans",
  eyebrow: "Data reports",
  title: "Numbers you can quote",
  description: "Our own counts from public data: restaurant inspections, workplace amputations, missed deadlines and AI-written plans. Free to quote, with method and sources.",
  lead: "We download public data, count, and publish the result with the method and the sources. Every figure here is our own count.",
  reuseTitle: "Use these numbers",
  reuse: "You may quote them freely, including in articles, with a link to the report and to the public dataset it names.",
  ask: "Working on a story and need a figure we have not published? Write to",
  contact: "hello@zavqera.com",
  more: "Public delivery dates of well-known companies, and what became of them:",
  promises: "the Promise Tracker",
  all: "All data reports",
});

/** One line per report: its title and its main figure, as the report states it. */
export const DATA_HUB_ENTRIES = Object.freeze([
  ...dataStories.map((story) => ({ href: `/data/${story.slug}`, title: story.title, ...story.key[0] })),
  ...dataReports.filter((report) => report.lang === "en").map((report) => ({ href: dataReportPath(report), title: report.title, ...report.key[0] })),
  { href: "/deadlines", title: DEADLINE_LABELS.title, figure: `${DEADLINE_STUDY.overall.onTimePct}%`, text: `of ${DEADLINE_STUDY.milestones.toLocaleString("en-US")} public GitHub milestones were closed by the end of their due day.` },
]);
