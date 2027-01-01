// The 2027 Receipts: dated public promises that big companies made for 2027,
// shown as one receipt per company. Same rules as the Promise Tracker
// (lib/promises.mjs): said publicly by the company or its leader, an explicit
// year or period, two sources, companies only. Reports and leaks don't count.
// English on purpose (US-first); every word the page shows is here.

export const RECEIPTS_CHECKED = "2027-01-01";
export const RECEIPTS_YEAR = 2027;

/** @type {import("./receipts-2027.d.mts").Promise2027[]} */
const PROMISES = [
  {
    id: "tesla-optimus-scale",
    company: "Tesla",
    item: "Optimus humanoid robot, useful and built at scale",
    promised: "Q4 2027 (Elon Musk, annual meeting, 3 December 2026)",
    due: "2027-12-31",
    sources: [
      ["Not a Tesla App: 2026 shareholder meeting recap", "https://www.notateslaapp.com/news/5131/2026-tesla-shareholder-meeting-recap-optimus-fsd-cybercab-more"],
      ["Interesting Engineering: Optimus mass production Q4 2027", "https://interestingengineering.com/ai-robotics/tesla-cybercab-production-optimus-ai5-chip"],
    ],
  },
  {
    id: "tesla-ai5",
    company: "Tesla",
    item: "AI5 chip in volume production",
    promised: "Q2 2027 (Elon Musk, annual meeting, 3 December 2026)",
    due: "2027-06-30",
    sources: [
      ["Not a Tesla App: 2026 shareholder meeting recap", "https://www.notateslaapp.com/news/5131/2026-tesla-shareholder-meeting-recap-optimus-fsd-cybercab-more"],
      ["Interesting Engineering: AI5 mass production Q2 2027", "https://interestingengineering.com/ai-robotics/tesla-cybercab-production-optimus-ai5-chip"],
    ],
  },
  {
    id: "nvidia-rubin-ultra",
    company: "Nvidia",
    item: "Rubin Ultra NVL576 AI systems",
    promised: "Second half of 2027 (Jensen Huang, GTC)",
    due: "2027-12-31",
    sources: [
      ["TechCrunch: Rubin Ultra in the second half of 2027", "https://techcrunch.com/2025/03/18/nvidia-announces-new-gpus-at-gtc-2025-including-rubin"],
      ["DCD: Rubin Ultra NVL576 coming second half of 2027", "https://datacenterdynamics.com/en/news/nvidias-rubin-ultra-nvl576-rack-expected-to-be-600kw-coming-second-half-of-2027"],
    ],
  },
  {
    id: "meta-vr-glasses",
    company: "Meta",
    item: "Meta VR Glasses on sale ($1,299.99)",
    promised: "Spring 2027 (Meta Connect, September 2026)",
    due: "2027-06-20",
    sources: [
      ["Meta: Introducing Meta VR Glasses", "https://www.meta.com/blog/meta-vr-glasses-announcement-meta-connect/"],
      ["UploadVR: shipping spring 2027 for $1300", "https://uploadvr.com/meta-vr-glasses-officially-announced-connect-2026"],
    ],
  },
  {
    id: "openai-device-reveal",
    company: "OpenAI",
    item: "First look at its first consumer device (with Jony Ive)",
    promised: "2027, after dropping a 2026 reveal (OpenAI to Fortune, 11 December 2026)",
    due: "2027-12-31",
    sources: [
      ["Fortune: OpenAI will not reveal its device in 2026", "https://fortune.com/2026/12/11/openai-will-not-reveal-hardware-device-in-2026-as-planned-ceo-sam-altman-says-leaks-could-start-to-happen/"],
      ["Digital Trends: the reveal skips 2026", "https://digitaltrends.com/computing/openais-first-gadget-skips-its-big-reveal-this-year-with-no-explanation-offered"],
    ],
  },
  {
    id: "amazon-portable-ai",
    company: "Amazon",
    item: "Portable Alexa AI devices go on sale",
    promised: "2027 (Panos Panay, devices chief, December 2026)",
    due: "2027-12-31",
    sources: [
      ["Investing.com via Yahoo: mobile AI devices from 2027", "https://tech.yahoo.com/ai/meta-ai/articles/amazon-plans-multiple-mobile-ai-114637193.html"],
      ["Yahoo Finance: Amazon's plans for 2027", "https://finance.yahoo.com/media-advertising/articles/amazon-announces-ambitious-plans-reach-160700747.html"],
    ],
  },
  {
    id: "waymo-tokyo",
    company: "Waymo",
    item: "Driverless taxi service in Tokyo, with GO and Nihon Kotsu",
    promised: "2027 (Waymo, 14 September 2026)",
    due: "2027-12-31",
    sources: [
      ["Waymo: opening Tokyo in 2027", "https://waymo.com/blog/2026/09/opening-tokyo-in-2027-with-nihon-kotsu-go/"],
      ["Nippon.com (Jiji): Tokyo debut in 2027", "https://www.nippon.com/en/news/yjj2026091500355/"],
    ],
  },
  {
    id: "waymo-munich",
    company: "Waymo",
    item: "Commercial robotaxi rides in Munich",
    promised: "Towards the end of 2027 (Waymo)",
    due: "2027-12-31",
    sources: [
      ["Electric Vehicles: Munich for late 2027", "https://eletric-vehicles.com/waymo/waymo-announces-munich-expansion-for-late-2027-its-second-european-city/"],
      ["AI Weekly (Bloomberg): Munich by the end of 2027", "https://aiweekly.co/node/10899"],
    ],
  },
  {
    id: "rocket-lab-neutron",
    company: "Rocket Lab",
    item: "First launch of the Neutron rocket",
    promised: "2027 (Rocket Lab, 14 October 2026; first target was 2024)",
    due: "2027-12-31",
    sources: [
      ["Light Reading: Neutron delayed to 2027", "https://lightreading.com/satellite/rocket-lab-s-first-neutron-rocket-launch-delayed-to-2027"],
      ["Advanced Television: Peter Beck on the delay", "https://www.advanced-television.com/2026/10/15/rocket-lab-delays-neutron-rocket-launch/"],
    ],
  },
  {
    id: "boeing-777x",
    company: "Boeing",
    item: "First 777X delivery to an airline",
    promised: "2027 (Boeing, October 2025; first promised for 2020)",
    due: "2027-12-31",
    sources: [
      ["FLYING: delivery delayed to 2027", "https://www.flyingmag.com/boeing-delays-delivery-of-777x-again/"],
      ["BNN Bloomberg: nearly $5 billion charge", "https://www.bnnbloomberg.ca/business/2025/10/29/boeing-takes-near-us5-billion-hit-on-much-delayed-777x-program/"],
    ],
  },
  {
    id: "uber-lucid-nuro-bay-area",
    company: "Uber",
    item: "Driverless rides in the San Francisco Bay Area, with Lucid and Nuro",
    promised: "Q1 2027 (Dara Khosrowshahi, 4 November 2026; first promised for 2026)",
    due: "2027-03-31",
    sources: [
      ["Business Wire: driverless testing ahead of a Q1 2027 launch", "https://www.businesswire.com/news/home/20261124557985/en/Nuro-Lucid-and-Uber-Begin-Driverless-Testing-on-Public-Roads-in-the-San-Francisco-Bay-Area"],
      ["Engadget: public launch in the first quarter of 2027", "https://www.engadget.com/2326365/uber-and-lucid-start-testing-fully-driverless-rides-for-their-robotaxis-in-san-francisco/"],
    ],
  },
  {
    id: "spacex-starmind",
    company: "SpaceX",
    item: "First Starmind AI computer in orbit, with Nvidia chips",
    promised: "Q4 2027 (Elon Musk, 24 August 2026)",
    due: "2027-12-31",
    sources: [
      ["Light Reading: orbital data centers to start in Q4 2027", "https://www.lightreading.com/satellite/with-nvidia-on-board-spacex-orbital-data-centers-to-hit-significant-scale-in-2028"],
      ["The New Stack: first launch in the fourth quarter of 2027", "https://thenewstack.io/spacex-nvidia-orbital-ai/"],
    ],
  },
  {
    id: "lucid-cosmos",
    company: "Lucid",
    item: "Cosmos midsize electric SUV in production",
    promised: "Second half of 2027 (Silvio Napoli, 9 November 2026; first promised for late 2026)",
    due: "2027-12-31",
    sources: [
      ["InsideEVs: on track for the second half of 2027", "https://insideevs.com/news/815062/lucid-cosmos-tesla-model-y-production-on-track/"],
      ["Electric Vehicles: Napoli on the third-quarter call", "https://eletric-vehicles.com/lucid/lucid-cosmos-in-crash-testing-as-ceo-says-launch-details-coming-in-q1-2027/"],
    ],
  },
];

export const PROMISES_2027 = Object.freeze(PROMISES.map((p) => Object.freeze({ ...p, status: p.status ?? "open" })));

const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** One receipt per company, the company with most promises first. */
export const RECEIPTS = Object.freeze([...new Set(PROMISES_2027.map((p) => p.company))]
  .map((company) => {
    const items = PROMISES_2027.filter((p) => p.company === company);
    return { company, slug: slug(company), items, paid: items.filter((p) => p.status === "kept").length };
  })
  .sort((a, b) => b.items.length - a.items.length || a.company.localeCompare(b.company)));

export function receiptFor(slugValue) {
  return RECEIPTS.find((r) => r.slug === slugValue) ?? null;
}

/** A stable receipt number per company. */
export function companyReceiptNo(company) {
  let hash = 2166136261;
  for (const char of company.toLowerCase()) { hash ^= char.codePointAt(0); hash = Math.imul(hash, 16777619); }
  return `2027-${String((hash >>> 0) % 10000).padStart(4, "0")}`;
}

const fmt = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).toUpperCase();
export const dueLabel = (iso) => fmt(iso);

export const RECEIPTS_LABELS = {
  metaTitle: "The 2027 Receipts: what Big Tech promised for 2027",
  metaDescription: `${PROMISES_2027.length} dated public promises that Tesla, Nvidia, Meta, OpenAI, Amazon, Waymo and others made for 2027, as receipts. Two sources each. Checked all year.`,
  eyebrow: "ZAVQERA Promise Tracker · 2027",
  title: "We kept the receipts on what Big Tech promised for 2027.",
  lead: `Every promise here was said in public by the company or its leader, with a year or a date, and has two sources. ${PROMISES_2027.length} promises from ${RECEIPTS.length} companies. We'll mark each one paid or unpaid when its date comes.`,
  disclosure: "ZAVQERA makes a tool for keeping plans with dates and proof, so we care about promises. Reports, leaks and rumours are left out: if the company didn't say it, it isn't on a receipt. Companies only, no politicians.",
  checkedLabel: "Checked on",
  receipt: {
    header: (company) => `${company.toUpperCase()} · RECEIPT`,
    no: "No.",
    due: "DUE",
    total: "PROMISES",
    paid: "PAID SO FAR",
    paidValue: (paid, total) => `${paid} of ${total}`,
    footer: "Kept by ZAVQERA · zavqera.com/promises/2027",
  },
  sourcesLabel: "Sources",
  promisedLabel: "Promised",
  shareLabel: "Share this receipt",
  appleTitle: "Apple has no receipt",
  apple: "Apple almost never puts a public date on a product before it announces it. Everything said about Apple's 2027 plans comes from reports and leaks, so there is nothing on the record to keep a receipt for. That is a strategy too.",
  lastYearTitle: "How did 2026 go?",
  lastYear: "The Promise Tracker follows 40 dated promises from earlier years, including the ones due on 31 December 2026. The 2026 results are published in the first days of January.",
  lastYearLink: { text: "See the Promise Tracker", href: "/promises" },
  rulesTitle: "Rules",
  rules: [
    "Only promises said in public by the company or its leader, with a year, a quarter, a season or a date. Reports, leaks and analyst guesses are left out.",
    "Two sources for every promise.",
    "\"Due\" is the last day of the promised period: Q2 means 30 June, spring means 20 June, a year means 31 December.",
    "A promise is paid when it happens by the due day, as the company itself described it. We update the receipts during the year and keep the history.",
    "Spotted a promise we missed, or a mistake? Write to hello@zavqera.com and we check it within 24 hours.",
  ],
  cta: { title: "Keep receipts on your own promises", text: "Turn your 2027 resolution into 12 monthly check-ins with proof, and a receipt of your own to share.", href: "/resolutions", button: "Make my receipt" },
  promisesLink: "New: the 2027 Receipts. What Tesla, Nvidia, Meta, OpenAI and others promised for 2027.",
  ogAlt: "The 2027 Receipts: Big Tech's promises for 2027",
};
