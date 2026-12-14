// The Deadline Study: how often public GitHub milestones are closed by their
// due date. Every number below was worked out from GitHub's public API on
// 9 December 2026 with the rules in lib/deadline-check.mjs; the milestone-level
// data is downloadable at /data/deadline-study-2026.csv.
//
// Rules for this page (checked by test/deadline-study.test.mjs):
// - numbers here only, and they must add up;
// - repositories are counted, not ranked or shamed: the page names none;
// - the limits are said next to the numbers.

export const DEADLINE_CHECKED = "2026-12-09";
export const DEADLINE_CSV = "/data/deadline-study-2026.csv";

export const DEADLINE_STUDY = {
  milestones: 17790,
  repos: 11126,
  overall: { onTime: 2921, late: 7715, openWithWork: 3834, doneNotClosed: 3320, onTimePct: 16.4, latePct: 43.4, openWithWorkPct: 21.6, doneNotClosedPct: 18.7 },
  lateDays: { median: 11, q1: 2, q3: 43, withinWeekPct: 43.8, over90Pct: 15.3 },
  issues: { n: 35859, onTime: 22982, late: 8138, stillOpen: 4739, onTimePct: 64.1, latePct: 22.7, stillOpenPct: 13.2, medianLateDays: 9 },
  // [due weekday, milestones, % on time]
  byWeekday: [
    ["Monday", 2848, 15.8],
    ["Tuesday", 2450, 20.4],
    ["Wednesday", 2357, 18.7],
    ["Thursday", 2052, 21.6],
    ["Friday", 3839, 13.1],
    ["Saturday", 1715, 12.9],
    ["Sunday", 2529, 14.4],
  ],
  // [kind, milestones, % on time, % still open with work left]
  byKind: [
    ["Version releases (\"v2.3\", \"1.0\")", 6727, 29.7, 10.7],
    ["Months and quarters (\"March 2025\", \"Q3\")", 1375, 9.6, 17.2],
    ["Sprints and iterations", 2514, 7.6, 22.2],
    ["Other names", 7174, 8.3, 32.4],
  ],
  // [issues and pull requests in the milestone, milestones, % on time]
  bySize: [
    ["1 to 5", 3537, 11.9],
    ["6 to 20", 6687, 15.1],
    ["21 to 100", 5995, 18.4],
    ["More than 100", 1571, 24.8],
  ],
  // [year of the due date, milestones, % on time]
  byYear: [
    [2023, 6199, 14.8],
    [2024, 5571, 16.9],
    [2025, 5016, 17.8],
  ],
};

const S = DEADLINE_STUDY;
const n = (value) => value.toLocaleString("en-US");

export const DEADLINE_LABELS = {
  leaderboardLink: { text: "New: the Deadline Leaderboard. Which big open-source projects close their milestones on time?", href: "/deadlines/leaderboard" },
  metaTitle: "Only 1 in 6 software deadlines is met",
  metaDescription: `We checked ${n(S.milestones)} public GitHub milestones with a due date: ${S.overall.onTimePct}% were closed on time. Friday deadlines did worst. Check your repo.`,
  eyebrow: "ZAVQERA Deadline Study 2026",
  title: "How often do software teams hit their deadlines? We checked 17,790 of them.",
  lead: [
    `GitHub milestones are public deadlines: a group of issues and a due date. We read ${n(S.milestones)} of them from ${n(S.repos)} public repositories, almost all due from 2023 to 2026, and checked one thing: was the milestone closed by the end of its due day?`,
    `${S.overall.onTimePct}% were. The rest closed late, were never closed, or are still waiting for work.`,
  ],
  disclosure: "ZAVQERA makes a tool for tracking plans with dates and proof, so we have an interest in deadlines. The method, the limits and every milestone are published below so anyone can check the numbers.",
  checkedLabel: "Data read from GitHub on",
  keyTitle: "Key findings",
  key: [
    { figure: `${S.overall.onTimePct}%`, text: `of milestones were closed by their due date. ${S.overall.latePct}% closed late, ${S.overall.openWithWorkPct}% are still open with work left, and ${S.overall.doneNotClosedPct}% finished their work but were never closed.` },
    { figure: `${Math.round(S.issues.onTimePct)}%`, text: `of the individual tasks in those milestones were done on time. Most of the work lands; it is the last tasks that make the whole deadline slip.` },
    { figure: "Friday", text: `is the most common due day and one of the worst: ${S.byWeekday[4][2]}% of Friday deadlines were met, against ${S.byWeekday[3][2]}% on Thursday. The gap holds for releases and for sprints.` },
    { figure: `${S.byKind[2][2]}%`, text: `of sprints closed on time, against ${S.byKind[0][2]}% of version releases.` },
    { figure: `${S.lateDays.median} days`, text: `is the median delay of a late milestone. ${S.lateDays.withinWeekPct}% were less than a week late; ${S.lateDays.over90Pct}% were more than 90 days late.` },
  ],
  weekdayTitle: "The day of the deadline matters",
  weekdayText: "Milestones grouped by the weekday of their due date. Friday is the most popular choice, and it is met far less often than the middle of the week. The weekend is no better.",
  weekdayColumns: ["Due day", "Milestones", "Closed on time"],
  kindTitle: "Releases beat sprints",
  kindText: "Milestones grouped by their name. Releases named after a version number are met three to four times as often as sprints, months or quarters. Sprints are also the kind most often left behind: almost a third finished their work but were never closed.",
  kindColumns: ["Kind of milestone", "Milestones", "Closed on time", "Still open with work left"],
  sizeTitle: "Bigger milestones are met more often, not less",
  sizeText: "Milestones grouped by how many issues and pull requests they hold. Small milestones are the ones most often left open, perhaps because nobody comes back to close them.",
  sizeColumns: ["Issues and pull requests", "Milestones", "Closed on time"],
  yearTitle: "A slow improvement",
  yearText: "By the year of the due date. Deadlines due in 2026 are left out here because many have only just passed.",
  yearColumns: ["Due in", "Milestones", "Closed on time"],
  meaningTitle: "What this means for your team",
  meaning: [
    "A deadline rarely fails because nothing was done. Almost two thirds of the tasks were finished in time. It slips on the last few tasks, and more often when the date is a Friday.",
    "Three habits follow from the numbers: give the last tasks an owner, prefer mid-week dates to Fridays, and close the milestone (or move the date openly) on the day it is due.",
  ],
  cta: { title: "Turn your next deadline into steps with owners and proof", text: "Paste a plan and ZAVQERA turns it into a checklist with dates, owners and proof for every finished step. Free to try, no account needed.", href: "/try", button: "Try it with your plan" },
  check: {
    title: "Check your own repository",
    intro: "Type a public GitHub repository. Your browser reads its milestones from GitHub's public API and scores them with the same rules as the study.",
    label: "Repository (owner/name or GitHub link)",
    placeholder: "e.g. microsoft/vscode",
    button: "Check deadlines",
    loading: "Reading milestones…",
    privacy: "Nothing passes through ZAVQERA: the request goes from your browser to api.github.com. GitHub allows about 60 checks an hour from one network.",
    badInput: "Type a repository as owner/name, for example microsoft/vscode.",
    notFound: "GitHub did not find that repository. Only public repositories can be checked.",
    rateLimited: "GitHub's hourly limit for your network has been reached. Try again in an hour.",
    failed: "GitHub did not answer. Try again in a moment.",
    sinceNote: (date) => `Counting only milestones due on or after ${date}, as in the leaderboard. Check again without the date to score every year.`,
    none: (repo) => `${repo} has no milestones with a due date that passed more than a week ago, so there is nothing to score yet.`,
    scoreText: (decided) => `of ${decided} milestone${decided === 1 ? "" : "s"} with a passed due date were closed on time.`,
    compare: (pct, study) => pct >= study ? `That is above the ${study}% we found across ${n(S.milestones)} milestones.` : `That is below the ${study}% we found across ${n(S.milestones)} milestones.`,
    badgeTitle: "Add the badge to your README",
    badgeText: "The badge shows today's score and links to this check, so anyone can see it again.",
    copy: "Copy badge Markdown",
    copied: "Copied",
  },
  action: {
    title: "Get warned before the next one slips",
    text: "Milestone Deadline Check is a free, open-source GitHub Action that runs these same rules in your workflow: it flags overdue and due-soon milestones, scores your track record against the study, and writes it to the job summary. No dependencies, and nothing leaves GitHub.",
    href: "https://github.com/marketplace/actions/milestone-deadline-check",
    button: "Get the GitHub Action",
  },
  status: { on_time: "Closed on time", late: "Closed late", open_with_work: "Still open with work left", done_not_closed: "Work done, never closed" },
  methodTitle: "Method and limits",
  method: [
    `Source: GitHub's public REST API, read on ${DEADLINE_CHECKED}. We searched for issues that belong to a milestone, created on every third day from January 2023 to December 2025 (every day in January and February 2023), two result pages per day, and kept each milestone that has a due date. ${n(S.milestones)} milestones from ${n(S.repos)} repositories remained after the rules below.`,
    "A milestone counts when its due day ended at least 7 days before we read it and it holds at least one issue or pull request. The whole due day counts, in any time zone (24 hours of grace).",
    "On time means the milestone was closed by the end of its due day. GitHub keeps only the latest due date, so a team that moved its date shows as on time: the real on-time share is probably lower than ours.",
    "Closing a milestone is a habit, not proof that work shipped. Some teams finish on time and close days later; that is why we also report the share of individual tasks done by the due date, and the milestones that finished all their work but were never closed.",
    "The sample is not random over all milestones: a milestone with many issues is more likely to be found through its issues. Bigger milestones do better, so this may lift the overall share a little.",
    "Weekdays use the due date as GitHub stores it. Kinds of milestone come from the name: a version number, a month or quarter, a sprint or iteration, or anything else.",
    "We kept no people's names, logins or issue text: only repository names, milestone numbers, dates, states and counts.",
  ],
  related: "A study by Zhang and others (Journal of Software: Evolution and Process, 2020) looked at how projects use GitHub's milestone tool in general; this study measures one thing, whether the due date was met.",
  dataTitle: "Download the data",
  data: `Every milestone in the study, one row each: repository, milestone number, due date, closed date, state, open and closed issues, and our status (CSV, ${n(S.milestones)} rows). Open a milestone at github.com/<repository>/milestone/<number>.`,
  dataButton: "Download the CSV",
  reuseTitle: "Use these numbers",
  reuse: "The numbers and the CSV are published under CC BY 4.0: quote and reuse them freely, including in articles, with a link to this page as the source. Found a mistake? Write to hello@zavqera.com and we correct it within 24 hours.",
  faqTitle: "Questions and answers",
  faq: [
    { q: "What share of software deadlines are met?", a: `In ${n(S.milestones)} public GitHub milestones with a due date, ${S.overall.onTimePct}% were closed by the end of their due day. ${Math.round(S.issues.onTimePct)}% of the individual tasks in them were done on time.` },
    { q: "Which weekday is best for a deadline?", a: `Thursday (${S.byWeekday[3][2]}% met) and Tuesday (${S.byWeekday[1][2]}%) did best; Friday (${S.byWeekday[4][2]}%) and the weekend did worst.` },
    { q: "How late is a late milestone?", a: `The median late milestone closed ${S.lateDays.median} days after its due day. ${S.lateDays.withinWeekPct}% were less than a week late.` },
    { q: "Can I check my own project?", a: "Yes. Type a public repository above; your browser reads its milestones from GitHub and scores them with the same rules, and you can add the result as a README badge." },
  ],
  sourcesTitle: "Sources",
  sources: [
    ["GitHub REST API: milestones", "https://docs.github.com/en/rest/issues/milestones"],
    ["GitHub REST API: search issues", "https://docs.github.com/en/rest/search/search#search-issues-and-pull-requests"],
    ["GitHub Docs: about milestones", "https://docs.github.com/en/issues/using-labels-and-milestones-to-track-work/about-milestones"],
    ["Zhang et al. (2020), GitHub's milestone tool: a mixed-methods analysis on its use", "https://doi.org/10.1002/smr.2229"],
  ],
};
