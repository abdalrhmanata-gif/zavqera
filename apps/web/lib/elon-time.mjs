// "Elon Time": how much longer Elon Musk's dated public promises have taken
// than he said. Part of the Promise Tracker (/promises/elon-time).
//
// Rules (checked by test/elon-time.test.mjs):
// - only promises with a stated date and two sources each; no adjectives;
// - the multiplier is (outcome date - date said) / (promised date - date said);
//   for a promise not yet delivered, today stands in for the outcome, so its
//   multiplier is a lower bound that grows every day;
// - promises whose date has not passed yet are listed but not counted.

import { trackedPromises } from "./promises.mjs";

export const ELON_CHECKED = "2027-01-01";
const DAY = 86400000;

// Entries already on /promises, with the date each promise was made.
const FROM_TRACKER = {
  "tesla-semi": "2017-11-16",
  "tesla-roadster-2": "2017-11-16",
  "tesla-cybertruck": "2019-11-21",
  "tesla-million-robotaxis": "2019-04-22",
  "tesla-optimus-factories": "2024-06-13",
  "tesla-unsupervised-fsd": "2025-07-23",
  "tesla-cybercab-production": "2025-11-06",
  "neuralink-blindsight": "2025-03-31",
  "spacex-starship-mars-2026": "2025-05-29",
};

// Promises only on this page.
const OWN = [
  {
    id: "summon-across-country", company: "Tesla", title: "Summon your Tesla from across the country",
    said: "2016-01-10", saidLabel: "Tweet, 10 January 2016", promised: "In about 2 years", due: "2018-01-10",
    outcome: "Summon works in car parks only; no Tesla has been summoned across the country.",
    sources: [["Engadget: summon anywhere by 2018", "https://www.engadget.com/2016/01/10/tesla-summon-anywhere-by-2018/"], ["Futurism: the 2016 prediction", "https://futurism.com/tesla-summon-prediction"]],
  },
  {
    id: "coast-to-coast-demo", company: "Tesla", title: "A self-driving demo drive from Los Angeles to New York",
    said: "2016-10-19", saidLabel: "Conference call, 19 October 2016", promised: "By the end of 2017", due: "2017-12-31",
    outcome: "Tesla never ran the demo. In January 2026 an owner reported a coast-to-coast trip on supervised FSD, with people charging the car.",
    sources: [["Inverse: the 2016 promise", "https://www.inverse.com/innovation/tesla-full-self-driving-reveal-5-years-on"], ["CleanTechnica: an owner's trip in 2026", "https://cleantechnica.com/2026/01/06/a-tesla-completes-coast-to-coast-journey-driving-itself-the-whole-way-finally/"]],
  },
  {
    id: "model-3-5000", company: "Tesla", title: "Model 3 production at 5,000 a week",
    said: "2017-07-28", saidLabel: "July 2017", promised: "By December 2017", due: "2017-12-31",
    outcome: "Reached in the last week of June 2018.", outcomeDate: "2018-07-01",
    sources: [["TechCrunch: goal first set for the end of 2017", "https://techcrunch.com/2018/07/01/tesla-model-3-production-goal/"], ["NPR: 5,000 Model 3s a week", "https://www.npr.org/2018/07/02/625250383/elon-musk-hails-tesla-reaching-goal-of-5-000-model-3s-a-week"]],
  },
  {
    id: "falcon-heavy", company: "SpaceX", title: "First Falcon Heavy flight",
    said: "2011-04-05", saidLabel: "Press conference, April 2011", promised: "2013", due: "2013-12-31",
    outcome: "First flight on 6 February 2018.", outcomeDate: "2018-02-06",
    sources: [["Space.com: Musk predicted a 2013 first flight", "https://www.space.com/39606-spacex-falcon-heavy-fourth-car-space.html"], ["Inverse: the delays to 2018", "https://inverse.com/article/54689-falcon-heavy-how-spacex-s-rocket-went-from-elon-musk-dream-to-first-launch"]],
  },
  {
    id: "mars-cargo-2022", company: "SpaceX", title: "Two cargo ships landed on Mars",
    said: "2017-09-29", saidLabel: "IAC Adelaide, 29 September 2017", promised: "2022", due: "2022-12-31",
    outcome: "No Starship has flown to Mars.",
    sources: [["TechCrunch: two cargo missions by 2022", "https://techcrunch.com/2017/09/28/everything-spacex-revealed-about-its-updated-plan-to-reach-mars-by-2022/"], ["MarketWatch: Mars in 2026 unlikely", "https://www.morningstar.com/news/marketwatch/20260107182/why-elon-musk-now-says-it-would-be-a-distraction-for-spacex-to-go-to-mars-this-year"]],
  },
  {
    id: "mars-crew-2024", company: "SpaceX", title: "First crewed ships to Mars",
    said: "2017-09-29", saidLabel: "IAC Adelaide, 29 September 2017", promised: "2024", due: "2024-12-31",
    outcome: "No crewed Mars mission has launched.",
    sources: [["Space.com: people to Mars by 2024", "https://www.space.com/38313-elon-musk-spacex-fly-people-to-mars-2024.html"], ["MarketWatch: Mars in 2026 unlikely", "https://www.morningstar.com/news/marketwatch/20260107182/why-elon-musk-now-says-it-would-be-a-distraction-for-spacex-to-go-to-mars-this-year"]],
  },
  {
    id: "neuralink-first-human", company: "Neuralink", title: "Neuralink in a first human patient",
    said: "2019-07-16", saidLabel: "Neuralink presentation, 16 July 2019", promised: "By the end of 2020", due: "2020-12-31",
    outcome: "First human implant on 28 January 2024.", outcomeDate: "2024-01-28",
    sources: [["CNBC: first patient before the end of 2020", "https://www.cnbc.com/2019/07/17/elon-musk-brain-machine-startup-neuralink-plans-human-trials-in-2020.html"], ["NPR: the first human implant", "https://www.npr.org/2024/01/30/1227850900/elon-musk-neuralink-implant-clinical-trial"]],
  },
  {
    id: "model-y", company: "Tesla", title: "Model Y deliveries",
    said: "2019-03-14", saidLabel: "Model Y reveal, March 2019", promised: "Fall 2020", due: "2020-12-20",
    outcome: "Deliveries began in March 2020, about six months early.", outcomeDate: "2020-03-13",
    sources: [["TechCrunch: six months ahead of schedule", "https://techcrunch.com/2020/03/17/model-y-deliveries-begin-heres-what-is-new-in-teslas-ev-crossover"], ["The Motley Fool: deliveries under way", "https://www.fool.com/investing/2020/03/16/tesla-model-y-deliveries-have-begun.aspx"]],
  },
  {
    id: "optimus-prototype", company: "Tesla", title: "A working Optimus robot prototype",
    said: "2021-08-19", saidLabel: "AI Day, 19 August 2021", promised: "Sometime in 2022", due: "2022-12-31",
    outcome: "Prototype shown walking at AI Day on 30 September 2022.", outcomeDate: "2022-09-30",
    sources: [["InsideEVs: prototype next year", "https://insideevs.com/news/527781/tesla-bot-prototype-confirmed-2022/"], ["CNBC: prototype shown at AI Day 2022", "https://www.cnbc.com/2022/09/30/elon-musk-shows-off-humanoid-robot-prototype-at-tesla-ai-day.html"]],
  },
  {
    id: "robotaxi-austin", company: "Tesla", title: "Robotaxi rides in Austin",
    said: "2025-01-29", saidLabel: "Earnings call, January 2025", promised: "June 2025", due: "2025-06-30",
    outcome: "Paid rides began in Austin on 22 June 2025, with a safety monitor on board.", outcomeDate: "2025-06-22",
    sources: [["Reuters (via AOL): the June plan", "https://www.aol.com/news/tesla-robotaxi-rollout-austin-tests-173429652.html"], ["Fortune: launch on 22 June", "https://fortune.com/2025/06/22/elon-musk-tesla-robotaxi-service-launch-austin-420-flat-fee/"]],
  },
  {
    id: "grok-3", company: "xAI", title: "Grok 3",
    said: "2024-07-15", saidLabel: "Post on X, July 2024", promised: "End of 2024", due: "2024-12-31",
    outcome: "Released on 17 February 2025.", outcomeDate: "2025-02-17",
    sources: [["TechCrunch: missed the end-of-year date", "https://techcrunch.com/2025/01/02/xais-next-gen-grok-model-didnt-arrive-on-time-adding-to-a-trend"], ["TechCrunch: Grok 3 released", "https://techcrunch.com/2025/02/17/elon-musks-ai-company-xai-releases-its-latest-flagship-ai-grok-3"]],
  },
];

function fromTracker(id, said) {
  const p = trackedPromises.find((entry) => entry.id === id);
  if (!p) throw new Error(`missing tracker entry ${id}`);
  const delivered = p.status === "on_time" || p.status === "late_delivered";
  return {
    id, company: p.company, title: p.title, said, saidLabel: new Date(`${said}T00:00:00Z`).toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" }), promised: p.promised, due: p.due,
    outcome: p.outcome, outcomeDate: delivered ? p.outcomeDate : undefined, sources: p.sources, fromTracker: true,
  };
}

export const elonPromises = [...OWN, ...Object.entries(FROM_TRACKER).map(([id, said]) => fromTracker(id, said))];

const ms = (iso) => Date.parse(`${iso}T00:00:00Z`);

export function elonRow(entry, today = new Date(`${ELON_CHECKED}T00:00:00Z`)) {
  const said = ms(entry.said);
  const due = ms(entry.due);
  if (due >= today.getTime()) return { ...entry, state: "not_due", multiplier: null };
  const end = entry.outcomeDate ? ms(entry.outcomeDate) : today.getTime();
  const multiplier = Math.round(((end - said) / (due - said)) * 10) / 10;
  const state = !entry.outcomeDate ? "not_delivered" : ms(entry.outcomeDate) <= due ? "on_time" : "late";
  return { ...entry, state, multiplier, daysLate: state === "late" ? Math.round((end - due) / DAY) : 0 };
}

function median(values) {
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

export function elonSummary(today) {
  const rows = elonPromises.map((entry) => elonRow(entry, today));
  const counted = rows.filter((row) => row.state !== "not_due");
  const exact = (entry) => {
    const s = ms(entry.said); const d = ms(entry.due);
    const e = entry.outcomeDate ? ms(entry.outcomeDate) : (today ?? new Date(`${ELON_CHECKED}T00:00:00Z`)).getTime();
    return (e - s) / (d - s);
  };
  const delivered = counted.filter((row) => row.outcomeDate);
  return {
    rows: [...rows].sort((a, b) => (b.multiplier ?? -1) - (a.multiplier ?? -1)),
    counted: counted.length,
    onTime: counted.filter((row) => row.state === "on_time").length,
    late: counted.filter((row) => row.state === "late").length,
    notDelivered: counted.filter((row) => row.state === "not_delivered").length,
    notDue: rows.length - counted.length,
    median: Math.round(median(counted.map(exact)) * 10) / 10,
    medianDelivered: Math.round(median(delivered.map(exact)) * 10) / 10,
  };
}

export const ELON_LABELS = {
  metaTitle: "Elon Time: how late are Elon Musk's promises?",
  metaDescription: "Elon Musk's deadlines next to what happened, from Falcon Heavy to robotaxis and Optimus: how many times longer each promise took. Two sources for each.",
  eyebrow: "ZAVQERA Promise Tracker",
  title: "Elon Time: how much longer do Musk's deadlines take?",
  lead: "\"Elon Time\" is the joke that a Musk date needs a multiplier. We checked it: every dated public promise from Elon Musk and his companies that we could confirm with two sources, from the first Falcon Heavy to Tesla's robotaxis.",
  method: "Multiplier = time from the day the promise was made to the day it was delivered, divided by the time Musk gave. 1.0× is exactly on time; 2.0× took twice as long. For a promise not delivered yet, today stands in for the delivery date, so its multiplier keeps growing. Promises whose date has not come yet are listed but not counted.",
  checked: "Checked on",
  keyTitle: "The numbers",
  medianText: (s) => `is the median Elon Time across ${s.counted} promises whose date has passed. Counting only the ${s.onTime + s.late} that were delivered, it is ${s.medianDelivered}×.`,
  onTimeText: (s) => `of ${s.counted} were delivered on time or early, including Model Y (six months early) and the Austin robotaxi launch.`,
  notDeliveredText: (s) => `have not been delivered yet, the oldest from 2016.`,
  fairTitle: "Being fair to Musk",
  fair: [
    "Musk often adds a hedge (\"hopefully\", \"aspirationally\", \"50-50\"); we count the date he gave and quote his wording where it matters.",
    "Several of these were the hardest engineering problems of their decade, and many were delivered in the end: Falcon Heavy, Model 3 at volume, Cybertruck, Neuralink's first patient.",
    "The lesson is the same one the rest of the tracker shows: late but finished beats on time but abandoned.",
  ],
  tableTitle: "Every promise, longest wait first",
  columns: ["Promise", "Elon Time", "Said", "Promised for", "What happened"],
  state: { on_time: "On time", late: "Late", not_delivered: "Not delivered yet", not_due: "Not due yet" },
  growing: "and growing",
  ctaTitle: "Your deadlines don't need a multiplier",
  ctaText: "Turn a plan into steps with owners, dates and proof, and see what is slipping before the due date.",
  ctaButton: "Try it with your plan",
  ctaHref: "/try",
  backToTracker: "All 40 promises in the Promise Tracker",
  trackerLink: "New: Elon Time. How much longer do Musk's deadlines take than he says?",
  corrections: "Found a mistake or a promise we missed? Write to hello@zavqera.com with two sources; we correct within 24 hours.",
  sources: "Sources",
};
