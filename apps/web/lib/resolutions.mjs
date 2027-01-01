// Resolution Receipts: a free tool that turns a New Year's resolution into a
// 12-month plan with one check-in and one piece of proof per month, a
// shareable "receipt" card and a calendar file. No AI, no account: the plans
// are written here per kind of goal, and the person's own words fill them.
// English on purpose (US-first launch); every word the tool shows is here.

export const RESOLUTION_YEAR = 2027;
export const GOAL_MAX = 70;
export const NAME_MAX = 30;

// [id, label, example goal, 12 monthly steps [step, proof]]
const KINDS = [
  ["fitness", "Get fit", "Run a half marathon", [
    ["Pick your plan and book the first 3 sessions", "Screenshot of the booked sessions"],
    ["Train 3 times a week, every week", "Your training log for the month"],
    ["Add one longer session each week", "Distance or time of your longest session"],
    ["Test yourself: time a set distance", "The time, with the date"],
    ["Keep 3 sessions a week through the busy season", "Your training log"],
    ["Sign up for an event or a fixed challenge", "The registration confirmation"],
    ["Mid-year check: compare with your January test", "Both results side by side"],
    ["Build up to 80% of the goal distance or load", "Your longest or heaviest session"],
    ["Recover well: one rest week, then back to it", "Your training log"],
    ["Full rehearsal at goal effort", "Time, distance or weight logged"],
    ["Taper and prepare", "Your plan for the final weeks"],
    ["Do the event or hit the goal", "A photo, result or finisher record"],
  ]],
  ["weight", "Lose weight", "Lose 10 kg", [
    ["Write down your start weight and one change for January", "Start weight with the date"],
    ["Plan meals for the week every Sunday", "A photo of one weekly plan"],
    ["Walk or move 30 minutes on 5 days a week", "Your step or activity count"],
    ["Weigh in on the same day each week", "Your four weigh-ins"],
    ["Swap one daily habit (drinks, snacks, late meals)", "What you swapped and for how many days"],
    ["Check progress and adjust the plan", "Weight now vs. start"],
    ["Hold the habits through holidays and summer", "Your weigh-ins"],
    ["Add strength training twice a week", "Your training log"],
    ["Halfway-to-goal check", "Weight and a short note on what works"],
    ["Plan for the end-of-year season ahead of time", "Your plan for the holidays"],
    ["Keep the weekly weigh-ins", "Your weigh-ins"],
    ["Final weigh-in and a plan to keep it", "End weight with the date"],
  ]],
  ["save", "Save money", "Save $5,000", [
    ["Open a separate savings account", "Screenshot of the account (hide the numbers)"],
    ["Set an automatic transfer on payday", "The standing order confirmation"],
    ["Cancel one subscription you don't use", "The cancellation email"],
    ["Track every expense for one month", "Your spending list"],
    ["Cut your biggest spending leak by half", "This month vs. last month"],
    ["Halfway check: are you on track for the goal?", "Your savings balance"],
    ["Sell or return one thing you don't need", "The sale or refund"],
    ["Raise the automatic transfer a little", "The new transfer amount"],
    ["Plan the holiday spending now", "Your holiday budget"],
    ["Check the balance against the goal", "Your savings balance"],
    ["Don't touch the savings in the busy season", "Your balance"],
    ["Reach the goal and set next year's", "Your final balance"],
  ]],
  ["debt", "Pay off debt", "Pay off my credit card", [
    ["List every debt with its rate and minimum", "Your debt list"],
    ["Pick a method: highest rate first or smallest first", "The order you chose"],
    ["Set every minimum payment to automatic", "The confirmations"],
    ["Pay extra on the first debt", "This month's payment"],
    ["Find one extra source of money for the debt", "What it brought in"],
    ["Halfway check: total debt vs. January", "Both totals"],
    ["Keep the extra payments going", "This month's payments"],
    ["Close or clear the first debt", "The zero balance"],
    ["Roll its payment into the next one", "The new payment"],
    ["Check the total again", "Total debt now"],
    ["Avoid new debt over the holidays", "Your holiday budget"],
    ["Final check and a plan for what's left", "Your final total"],
  ]],
  ["career", "Grow my career", "Get a promotion", [
    ["Write down the role you want and what it needs", "Your one-page target"],
    ["Ask your manager what would get you there", "Notes from the conversation"],
    ["Pick one skill to build and start", "The course or project you chose"],
    ["Deliver one visible win", "What you shipped"],
    ["Ask for feedback from two people", "Their feedback"],
    ["Mid-year check with your manager", "Notes from the check-in"],
    ["Take on a stretch task", "What you took on"],
    ["Write down your results with numbers", "Your results list"],
    ["Update your CV and profile", "The updated profile"],
    ["Make the case: ask for it", "The date you asked"],
    ["Follow up on the answer", "The outcome or next step"],
    ["Review the year and set next year's goal", "Your year in one page"],
  ]],
  ["business", "Start a business", "Launch my side business", [
    ["Write one sentence: who it's for and what it does", "The sentence"],
    ["Talk to 5 people who might pay", "Notes from the 5 talks"],
    ["Build the smallest version you can sell", "A link or photo"],
    ["Get your first paying customer", "The first receipt (hide the name)"],
    ["Set up the basics: account, invoices, records", "The setup done"],
    ["Halfway check: customers and money in", "Your numbers"],
    ["Fix the one thing customers complain about", "What you changed"],
    ["Find one channel that brings customers", "Where they came from"],
    ["Double down on that channel", "This month's customers"],
    ["Set prices for next year", "Your price list"],
    ["Plan taxes and the year-end", "Your year-end checklist"],
    ["Review the year: what to keep, stop and start", "Your one-page review"],
  ]],
  ["learn", "Learn a skill or language", "Learn Spanish", [
    ["Pick one course or method and a fixed daily time", "The course and your time slot"],
    ["Practise 20 minutes a day", "Your streak or log"],
    ["Learn the first 300 words or basics", "A short test result"],
    ["Use it once with a real person or project", "What you did"],
    ["Keep the daily practice going", "Your streak or log"],
    ["Halfway test against your January level", "Both results"],
    ["Add one harder resource (book, show, project)", "What you added"],
    ["Use it for a full day or a real task", "What you did"],
    ["Take a level test or finish a project", "The result"],
    ["Teach one thing to someone else", "What you taught"],
    ["Fill your biggest gap", "What you worked on"],
    ["Final test and plan for next year", "Your end result"],
  ]],
  ["read", "Read more", "Read 24 books", [
    ["Make a list of 12 books you want to read", "Your list"],
    ["Read 20 pages a day", "Pages read this month"],
    ["Finish two books", "Their titles"],
    ["Join or start a reading group, or share a review", "The group or the review"],
    ["Keep two books a month", "Their titles"],
    ["Halfway count", "Books finished so far"],
    ["Read one book outside your usual taste", "Its title"],
    ["Keep two books a month", "Their titles"],
    ["Re-read your favourite of the year", "Its title"],
    ["Keep two books a month", "Their titles"],
    ["Pick next year's first book", "Its title"],
    ["Final count and your top 3", "Your list"],
  ]],
  ["quit", "Break a bad habit", "Quit smoking", [
    ["Write down when and why the habit happens", "Your trigger list"],
    ["Pick a start day and tell two people", "Who you told"],
    ["Replace the habit with one thing you'll do instead", "Your replacement"],
    ["Count the days without it", "Your day count"],
    ["Plan for your hardest situation", "Your plan"],
    ["Halfway check: days without it", "Your day count"],
    ["Remove one thing that triggers it", "What you removed"],
    ["Keep counting", "Your day count"],
    ["Spend the money or time you saved on something good", "What you got"],
    ["Keep counting", "Your day count"],
    ["Plan for the holidays", "Your plan"],
    ["Celebrate the year and the total", "Your total days"],
  ]],
  ["wellbeing", "Sleep and feel better", "Sleep 7 hours a night", [
    ["Set a fixed bedtime and wake-up time", "Your two times"],
    ["Screens off 30 minutes before bed", "Nights you did it"],
    ["Move outside every day", "Your days outside"],
    ["Track your sleep for a month", "Your average"],
    ["Cut caffeine after noon", "Days you did it"],
    ["Halfway check: how you feel vs. January", "A short note"],
    ["Book one check-up you've put off", "The appointment"],
    ["Plan one real rest day a week", "Your rest days"],
    ["Keep the bedtime through busy weeks", "Your average"],
    ["Add one habit that calms you down", "What you added"],
    ["Protect your sleep over the holidays", "Your plan"],
    ["Review the year and keep what worked", "Your note"],
  ]],
  ["people", "Family and friends", "Call my parents every week", [
    ["Write down who you want to see more", "Your list"],
    ["Put a recurring call or visit in your calendar", "The calendar entry"],
    ["Plan one day out together", "The plan"],
    ["Keep the weekly call or visit", "Calls this month"],
    ["Write a letter or message that matters", "You sent it"],
    ["Halfway check: how often you met", "Your count"],
    ["Plan a trip or a bigger day", "The plan"],
    ["Keep the weekly call or visit", "Calls this month"],
    ["Learn one thing about their life you didn't know", "What you learned"],
    ["Keep the weekly call or visit", "Calls this month"],
    ["Plan the holidays together", "The plan"],
    ["Look back on the year together", "A photo or note"],
  ]],
  ["create", "Make something", "Write a book", [
    ["Decide what you'll make and the size of it", "One sentence and a target size"],
    ["Work on it at a fixed time, 4 days a week", "Your sessions"],
    ["Finish a first rough piece", "The piece"],
    ["Show it to one person you trust", "Their feedback"],
    ["Keep the fixed sessions", "Your sessions"],
    ["Halfway: how much is done?", "Your progress"],
    ["Fix the weakest part", "What you changed"],
    ["Keep the fixed sessions", "Your sessions"],
    ["Finish the full draft", "The draft"],
    ["Polish and get one more round of feedback", "The feedback"],
    ["Prepare to share or publish it", "Your plan"],
    ["Share it with the world", "The link or a photo"],
  ]],
];

export const RESOLUTION_KINDS = Object.freeze(KINDS.map(([id, label, example]) => ({ id, label, example })));
const BY_ID = new Map(KINDS.map((kind) => [kind[0], kind]));
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function isKind(value) { return BY_ID.has(value); }

/** Trimmed, single-line text of at most `max` characters. */
export function cleanText(value, max) {
  return String(value ?? "").replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max).trim();
}

const lastDay = (year, month) => new Date(Date.UTC(year, month + 1, 0)).toISOString().slice(0, 10);

/** The 12-month plan: [{ month, due, step, proof }]. */
export function resolutionPlan(kind, year = RESOLUTION_YEAR) {
  const found = BY_ID.get(kind) ?? BY_ID.get("fitness");
  return found[3].map(([step, proof], index) => ({ month: MONTHS[index], due: lastDay(year, index), step, proof }));
}

/** A receipt number that is the same for the same goal, so a shared link always shows the same card. */
export function receiptNumber(goal, name = "") {
  let hash = 2166136261;
  for (const char of `${goal}|${name}`.toLowerCase()) { hash ^= char.codePointAt(0); hash = Math.imul(hash, 16777619); }
  return String((hash >>> 0) % 1000000).padStart(6, "0");
}

/** The query string of a shared receipt. */
export function receiptQuery({ goal, kind, name }) {
  const params = new URLSearchParams({ g: cleanText(goal, GOAL_MAX), k: isKind(kind) ? kind : "fitness" });
  const who = cleanText(name, NAME_MAX);
  if (who) params.set("n", who);
  return params.toString();
}

/** Reads a shared receipt from search params; null when the goal is missing. */
export function readReceipt(params) {
  const get = (key) => (typeof params?.get === "function" ? params.get(key) : params?.[key]);
  const goal = cleanText(Array.isArray(get("g")) ? get("g")[0] : get("g"), GOAL_MAX);
  if (!goal) return null;
  const kindRaw = Array.isArray(get("k")) ? get("k")[0] : get("k");
  return { goal, kind: isKind(kindRaw) ? kindRaw : "fitness", name: cleanText(Array.isArray(get("n")) ? get("n")[0] : get("n"), NAME_MAX) };
}

/** The plan as ZAVQERA's paste flow reads it: a heading, then dated steps. */
export function resolutionAsPlan({ goal, kind }, year = RESOLUTION_YEAR) {
  return [`# ${cleanText(goal, GOAL_MAX)} (${year})`, ...resolutionPlan(kind, year).map((row) => `- ${row.step} – ${row.due}`)].join("\n");
}

const ics = (value) => String(value).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const fold = (line) => { const out = []; let rest = line; while (rest.length > 74) { out.push(rest.slice(0, 74)); rest = ` ${rest.slice(74)}`; } out.push(rest); return out.join("\r\n"); };

/** An .ics file with one all-day check-in on the last day of every month. */
export function resolutionCalendar({ goal, kind, name }, { year = RESOLUTION_YEAR, now = new Date(), origin = "https://zavqera.com" } = {}) {
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const link = `${origin}/resolutions/r?${receiptQuery({ goal, kind, name })}`;
  const number = receiptNumber(goal, name);
  const events = resolutionPlan(kind, year).flatMap((row, index) => {
    const day = row.due.replace(/-/g, "");
    const next = new Date(Date.UTC(year, index + 1, 1)).toISOString().slice(0, 10).replace(/-/g, "");
    return ["BEGIN:VEVENT", `UID:resolution-${number}-${year}-${index + 1}@zavqera.com`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${next}`,
      fold(`SUMMARY:${ics(`${cleanText(goal, GOAL_MAX)}: ${row.month} check-in`)}`), fold(`DESCRIPTION:${ics(`${row.step}. Proof to keep: ${row.proof}. Your receipt: ${link}`)}`), "END:VEVENT"];
  });
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ZAVQERA//Resolution Receipts//EN", "CALSCALE:GREGORIAN", ...events, "END:VCALENDAR", ""].join("\r\n");
}

export const RESOLUTION_LABELS = {
  metaTitle: "Resolution Receipts: a 2027 plan you can actually keep",
  metaDescription: "Type your New Year's resolution and get a 12-month plan with one check-in and one proof a month, a shareable receipt and a calendar file. Free, no account.",
  eyebrow: "Free tool · New Year 2027",
  title: "Turn your 2027 resolution into a receipt.",
  lead: "Most resolutions are dead by mid-January because they're a wish, not a plan. Type yours: you get 12 monthly check-ins, the proof to keep each month, and a receipt to share so people can hold you to it.",
  goalLabel: "My 2027 resolution",
  kindLabel: "What kind of goal is it?",
  nameLabel: "Your first name (optional, shown on the receipt)",
  privacy: "Free, no account. Nothing is stored: your words live only in the link you share.",
  receipt: {
    header: "RESOLUTION RECEIPT",
    no: "No.",
    item: "ITEM",
    due: "DUE",
    dueValue: (year) => `31 DEC ${year}`,
    payments: "PAYMENTS",
    paymentsValue: "12 monthly proofs",
    paid: "PAID SO FAR",
    paidValue: "0 of 12",
    signed: "SIGNED",
    anonymous: "Someone with a plan",
    footer: "No refunds. No excuses. zavqera.com/resolutions",
  },
  seeReceipt: "See my receipt",
  emptyReceipt: "Type your resolution to print your receipt.",
  planTitle: "Your 12 check-ins",
  planColumns: ["By", "Do this", "Proof to keep"],
  share: "Copy my receipt link",
  copied: "Link copied",
  shareText: (goal, year) => `My ${year} resolution: ${goal}. Here's my receipt, hold me to it.`,
  shareX: "Share on X",
  shareLinkedIn: "Share on LinkedIn",
  calendar: "Add the 12 check-ins to my calendar",
  track: "Track it with proof in ZAVQERA",
  print: "Print the receipt",
  whyTitle: "Why a receipt works",
  why: [
    "A date turns a wish into a deadline. Twelve small deadlines are easier to keep than one big one.",
    "Proof keeps you honest: a log, a photo, a number. Not \"I think I did it\".",
    "Telling people makes it real. A shared receipt is a public promise, in a way that's fun to share.",
  ],
  chatgptTitle: "Would you rather ask ChatGPT?",
  chatgpt: "Add our free plugin in ChatGPT, then paste this:",
  chatgptAsk: "Turn my New Year's resolution into a short ZAVQERA checklist link. Ask me what it is first.",
  chatgptAfter: "You get a checklist with a link that you can tick off on your phone, without an account.",
  chatgptLink: "Add the plugin in ChatGPT",
  companyTitle: "Rather not do it alone?",
  company: "Who quits first? puts you in a room with people who are trying too. One tap a day, and three missed days put you out.",
  companyLink: "Join a room",
  quitterTitle: "Quitter's Day is 8 January 2027",
  quitter: "The second Friday of January is when many people give up on their resolutions. The first check-in on your receipt comes before that, on purpose: get one small win in January and you're already ahead.",
  sharedTitle: (name) => (name ? `${name}'s 2027 resolution` : "A 2027 resolution"),
  sharedLead: "This receipt is a public promise. The plan behind it has 12 monthly check-ins with proof.",
  makeYours: "Make your own receipt",
  ogAlt: "A Resolution Receipt for 2027",
  kindsTitle: "Plans for every kind of resolution",
};
