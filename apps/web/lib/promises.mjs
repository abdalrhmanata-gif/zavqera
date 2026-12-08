// The Promise Tracker at /promises: dated public delivery promises from
// well-known companies, and what happened to each one.
//
// Rules (also enforced in test/promises.test.mjs):
// - every promise has an explicit date or period, said publicly by the company
//   or its leader, and at least two sources;
// - the status is a fact with a source, never an opinion;
// - companies and products only: no politicians, no governments;
// - "due" is the last day of the promised period (ISO), so counters are
//   computed, never typed by hand.

export const PROMISES_CHECKED = "2026-12-08";

export const PROMISE_STATUSES = ["on_time", "late_delivered", "late", "missed", "cancelled", "open"];

/** @type {import("./promises.d.mts").TrackedPromise[]} */
export const trackedPromises = [
  {
    id: "gta-6",
    company: "Rockstar Games",
    title: "Grand Theft Auto VI release",
    promised: "2025, as shown in the first trailer (December 2023)",
    due: "2025-12-31",
    status: "late_delivered",
    outcome: "Released 19 November 2026, after two delays (to 26 May 2026, then to 19 November 2026).",
    outcomeDate: "2026-11-19",
    note: "Take-Two estimated $3.79 billion in first-day retail sales. Late, then finished: the biggest entertainment launch on record.",
    sources: [
      ["TechRadar: delayed again, still 2026", "https://www.techradar.com/gaming/grand-theft-auto-6-delayed-again-but-itll-still-ship-in-2026"],
      ["The Philadelphia Inquirer (AP): first-day sales", "https://www.inquirer.com/business/grand-theft-auto-vi-sales-record-rockstar-games-20261120.html"],
    ],
  },
  {
    id: "rivian-r2",
    company: "Rivian",
    title: "R2 SUV first customer deliveries in the first half of 2026",
    promised: "First half of 2026",
    due: "2026-06-30",
    status: "on_time",
    outcome: "First R2s handed to paying customers on 9 June 2026.",
    outcomeDate: "2026-06-09",
    sources: [
      ["Electrek: R2 validation units, H1 2026 guidance", "https://electrek.co/2026/01/15/rivian-starts-producing-r2-validation-units-deliveries-follow-soon/"],
      ["TechCrunch: Rivian starts R2 deliveries", "https://techcrunch.com/2026/06/09/rivian-starts-deliveries-of-its-all-important-r2-suv/"],
    ],
  },
  {
    id: "nintendo-switch-2",
    company: "Nintendo",
    title: "Switch 2 launch on 5 June 2025",
    promised: "5 June 2025 (announced 2 April 2025)",
    due: "2025-06-05",
    status: "on_time",
    outcome: "Launched on 5 June 2025, as announced.",
    outcomeDate: "2025-06-05",
    sources: [
      ["Nintendo press release (via Game Developer)", "https://www.gamedeveloper.com/press-release/nintendo-switch-2-launches-june-5-at-449-99-bringing-new-forms-of-game-communication-to-life"],
      ["UPI: Switch 2 released", "https://www.upi.com/Entertainment_News/2025/06/05/nintendo-switch-2-launch-mario-kart/9001749135695/"],
    ],
  },
  {
    id: "silksong",
    company: "Team Cherry",
    title: "Hollow Knight: Silksong release in 2025",
    promised: "2025 (window confirmed 2 April 2025; game first announced 2019)",
    due: "2025-12-31",
    status: "on_time",
    outcome: "Released 4 September 2025, inside the window the studio committed to.",
    outcomeDate: "2025-09-04",
    note: "Six years from announcement to launch, but the studio only gave a date once it could keep it.",
    sources: [
      ["Shacknews: 2025 window confirmed", "https://shacknews.com/article/143738/silksong-gets-2025-release-date"],
      ["TechRadar: release date set for 4 September 2025", "https://www.techradar.com/gaming/i-cant-believe-it-hollow-knight-silksong-finally-has-a-release-date-heres-when-you-can-play-it"],
    ],
  },
  {
    id: "amazon-alexa-plus",
    company: "Amazon",
    title: "Alexa+ early access starting in March 2025",
    promised: "March 2025 (announced 26 February 2025)",
    due: "2025-03-31",
    status: "on_time",
    outcome: "Early access began 31 March 2025, with some announced features still missing. Open to all US users from February 2026.",
    outcomeDate: "2025-03-31",
    sources: [
      ["MacRumors: Alexa+ announced, early access late March", "https://macrumors.com/2025/02/26/amazon-debuts-alexa-plus-generative-ai"],
      ["TechRadar: rollout started 31 March, features missing", "https://www.techradar.com/home/smart-home/alexa-plus-has-started-rolling-out-to-users-but-its-missing-these-5-useful-features"],
    ],
  },
  {
    id: "microsoft-recall",
    company: "Microsoft",
    title: "Recall broadly available on Copilot+ PCs on 18 June 2024",
    promised: "18 June 2024, at the Copilot+ PC launch",
    due: "2024-06-18",
    status: "late_delivered",
    outcome: "Pulled days before launch after security concerns; made available to all Copilot+ PCs on 25 April 2025.",
    outcomeDate: "2025-04-25",
    sources: [
      ["VentureBeat: broad release delayed", "https://venturebeat.com/ai/microsoft-delays-broad-release-of-recall-ai-feature-due-to-security-concerns"],
      ["Axios: Recall now available", "https://www.axios.com/2025/04/25/microsoft-recall-ai-pc"],
    ],
  },
  {
    id: "google-gemini-replaces-assistant",
    company: "Google",
    title: "Gemini replaces Google Assistant on most mobile devices by the end of 2025",
    promised: "End of 2025 (said March 2025)",
    due: "2025-12-31",
    status: "late_delivered",
    outcome: "Moved into 2026 in December 2025; the final switch on Android began 4 September 2026.",
    outcomeDate: "2026-09-04",
    sources: [
      ["Thurrott: full rollout delayed to 2026", "https://www.thurrott.com/mobile/android/330937/google-delays-full-gemini-rollout-on-android-to-2026"],
      ["TechRepublic: Assistant shutdown begins 4 September 2026", "https://www.techrepublic.com/article/news-google-assistant-shutdown-android-gemini/"],
    ],
  },
  {
    id: "tesla-cybertruck",
    company: "Tesla",
    title: "Cybertruck production in late 2021",
    promised: "Late 2021 (at the 2019 reveal)",
    due: "2021-12-31",
    status: "late_delivered",
    outcome: "First deliveries on 30 November 2023.",
    outcomeDate: "2023-11-30",
    sources: [
      ["Fortune: production first promised for 2021", "https://fortune.com/2022/04/08/elon-musk-tesla-cybertruck-2023/"],
      ["NPR: deliveries began after a two-year delay", "https://www.npr.org/2023/11/30/1216083781/tesla-cybertruck-release-musk"],
    ],
  },
  {
    id: "tesla-roadster-2",
    company: "Tesla",
    title: "Second-generation Roadster production in 2020",
    promised: "2020 (at the November 2017 reveal)",
    due: "2020-12-31",
    status: "late",
    outcome: "Production version shown on 15 October 2026; Tesla now says production starts in 2028.",
    sources: [
      ["Electrek: the Roadster's dates since 2017", "https://electrek.co/2026/04/21/tesla-roadster-unveil-imminent-after-years-delays/"],
      ["CNBC: Roadster unveiled, production in 2028", "https://www.cnbc.com/2026/10/15/tesla-roadster-reveal-what-to-know-about-the-delayed-ev.html"],
    ],
  },
  {
    id: "boeing-777x",
    company: "Boeing",
    title: "777X in service in 2020",
    promised: "2020",
    due: "2020-12-31",
    status: "late",
    outcome: "In October 2025 Boeing moved first delivery to 2027 and took a $4.9 billion charge.",
    sources: [
      ["FLYING: delivery delayed to 2027", "https://www.flyingmag.com/boeing-delays-delivery-of-777x-again/"],
      ["BNN Bloomberg: nearly $5 billion charge", "https://www.bnnbloomberg.ca/business/2025/10/29/boeing-takes-near-us5-billion-hit-on-much-delayed-777x-program/"],
    ],
  },
  {
    id: "tesla-million-robotaxis",
    company: "Tesla",
    title: "Over a million robotaxis on the road in 2020",
    promised: "2020 (Autonomy Day, 22 April 2019)",
    due: "2020-12-31",
    status: "missed",
    outcome: "No robotaxi network in 2020. In October 2026, several hundred vehicles were in Tesla's Robotaxi service.",
    sources: [
      ["CNBC: robotaxis next year", "https://www.cnbc.com/2019/04/22/elon-musk-says-tesla-robotaxis-will-hit-the-market-next-year.html"],
      ["The Motley Fool: the 2026 count", "https://fool.com/investing/2026/10/15/elon-musk-promised-a-million-robotaxis-by-2020-non"],
    ],
  },
  {
    id: "apple-airpower",
    company: "Apple",
    title: "AirPower charging mat in 2018",
    promised: "2018 (announced September 2017)",
    due: "2018-12-31",
    status: "cancelled",
    outcome: "Cancelled on 29 March 2019; Apple apologised to customers who were waiting.",
    outcomeDate: "2019-03-29",
    sources: [
      ["MacRumors: Apple cancels AirPower", "https://www.macrumors.com/2019/03/29/apple-officially-cancels-airpower/"],
      ["TechCrunch: cancelled over hardware standards", "https://techcrunch.com/2019/03/29/apple-cancels-AirPower-product-citing-inability-to-meet-its-high-standards-for-hardware"],
    ],
  },
  {
    id: "waymo-1m-rides",
    company: "Waymo",
    title: "One million paid rides per week by the end of 2026",
    promised: "End of 2026",
    due: "2026-12-31",
    status: "open",
    outcome: "Expanding city by city through 2026; result due 31 December 2026.",
    sources: [
      ["TechCrunch: the 1 million weekly trips goal", "https://techcrunch.com/2025/11/03/waymos-robotaxi-expansion-accelerates-with-3-new-cities"],
      ["AP via Star Tribune: 10 US markets in February 2026", "https://www.startribune.com/waymos-robotaxis-now-being-dispatched-in-10-major-us-markets-with-expansion-in-texas-and-florida/601587703"],
    ],
  },
  {
    id: "spacex-starship-mars-2026",
    company: "SpaceX",
    title: "First uncrewed Starship to Mars at the end of 2026",
    promised: "End of 2026 (Elon Musk, 2024 and May 2025, with 50-50 odds)",
    due: "2026-12-31",
    status: "open",
    outcome: "In January 2026 Musk said a 2026 Mars attempt was unlikely. Result due 31 December 2026.",
    sources: [
      ["Al Jazeera: 50-50 chance by late 2026", "https://www.aljazeera.com/news/2025/5/30/musk-says-50-50-chance-of-sending-uncrewed-starship-to-mars-by-late-2026"],
      ["MarketWatch: Mars this year would be a distraction", "https://www.morningstar.com/news/marketwatch/20260107182/why-elon-musk-now-says-it-would-be-a-distraction-for-spacex-to-go-to-mars-this-year"],
    ],
  },
];

const DAY = 86_400_000;

/** Whole days past the promised date: to the outcome if there is one, else to today. 0 when on time or still open. */
export function daysLate(entry, today = new Date()) {
  if (entry.status === "open") return 0;
  const due = Date.parse(`${entry.due}T00:00:00Z`);
  const end = entry.outcomeDate ? Date.parse(`${entry.outcomeDate}T00:00:00Z`) : today.getTime();
  return Math.max(0, Math.floor((end - due) / DAY));
}

/** Whole days until the promised date, for promises still open. */
export function daysLeft(entry, today = new Date()) {
  const due = Date.parse(`${entry.due}T00:00:00Z`);
  return Math.max(0, Math.ceil((due - today.getTime()) / DAY));
}

export function promiseCounts(entries = trackedPromises) {
  const counts = Object.fromEntries(PROMISE_STATUSES.map((status) => [status, 0]));
  for (const entry of entries) counts[entry.status] += 1;
  return counts;
}

export const PROMISE_LABELS = {
  eyebrow: "Promise Tracker",
  title: "They promised a date. Did they ship?",
  metaTitle: "Promise Tracker: did big companies ship on the date they promised?",
  metaDescription: "Dated public promises from Tesla, Apple, Google, Microsoft, Nintendo, Boeing and more, each with sources and a day count: on time, late but shipped, still late, missed or cancelled.",
  lead: [
    "Public delivery dates from well-known companies, each with its source and what actually happened.",
    "Late is not the end of the story. Some of the biggest launches on this page were late, then finished. The promises that hurt are the ones that never ship.",
  ],
  method: "How we track: only promises with a stated date or period, said publicly by the company or its leader. Every status has at least two sources. We record what happened, not opinions. No politicians or governments.",
  checked: "Checked on",
  scoreboard: "The scoreboard",
  filterAll: "All",
  filterLabel: "Show",
  company: "Company",
  promised: "Promised",
  outcome: "What happened",
  sources: "Sources",
  copyLink: "Copy link",
  copied: "Link copied",
  status: {
    on_time: "On time",
    late_delivered: "Late, then shipped",
    late: "Still late",
    missed: "Missed",
    cancelled: "Cancelled",
    open: "Still open",
  },
  daysLate: "days after the promised date",
  daysLeft: "days left",
  daysOverdue: "days overdue",
  lessonTitle: "Late but finished beats on time but abandoned.",
  lesson: "Most promises slip for the same reason: steps nobody owned, dates nobody checked. ZAVQERA turns any plan into owned steps with dates and proof, so yours ship.",
  ctaButton: "Turn your plan into steps",
  ctaHref: "/try",
  correctionsTitle: "Spotted a mistake or a newer date?",
  corrections: "Email hello@zavqera.com with a source. We check and correct within 24 hours.",
  suggest: "Know a dated public promise we should track? Send it with its source.",
};
