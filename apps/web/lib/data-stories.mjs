// US data reports: numbers worked out from open government data, published
// with the method, the limits and the sources so anyone can check them.
//
// The same rules as lib/data-reports.mjs, checked by test/data-stories.test.mjs:
// - every number comes from the dataset in `sources`, read on `checked`;
// - totals only: no restaurant, employer or person is named;
// - what the data cannot show is said on the page, next to the numbers;
// - no comparison by cuisine, owner background or anything like it.

export const STORIES_CHECKED = "2026-12-02";

// New York City: DOHMH Restaurant Inspection Results (data.cityofnewyork.us
// 43nn-pn8j), extract dated 1 Dec 2026. One row per violation; inspections are
// rows grouped by restaurant (CAMIS), date and inspection type. The current
// grade is the grade of each restaurant's latest graded inspection. Grade Z is
// "Grade Pending". Pests: violation codes 04K rats, 04L mice, 04M roaches,
// 04N filth flies, on cycle initial inspections from 1 Jan 2024.
export const NYC = {
  extract: "2026-12-01",
  inspections: 92529,
  graded: 25166,
  current: { A: 21601, B: 1786, C: 530, pending: 1249 },
  pendingBC: { total: 883, bRange: 547, cRange: 336 },
  shownBC: 2316,
  pendingShareOfBC: 27.6,
  boroughs: [
    ["Manhattan", 329, 800, 29.1],
    ["Queens", 269, 675, 28.5],
    ["Brooklyn", 194, 545, 26.3],
    ["Bronx", 68, 218, 23.8],
    ["Staten Island", 23, 77, 23.0],
  ],
  pendingDays: { median: 106, over180: 212, over365: 53 },
  aOnReinspection: { count: 5355, share: 24.8 },
  initial: { count: 39958, under14: 59.6, bRange: 22.0, cRange: 18.3 },
  pests: { mice: 15.9, rats: 3.2, rodents: 18.2, roaches: 5.9, flies: 13.9, any: 31.8 },
  pestBoroughs: [
    ["Bronx", 3903, 21.9, 7.0],
    ["Brooklyn", 10330, 19.6, 5.5],
    ["Staten Island", 1379, 19.1, 3.1],
    ["Queens", 9392, 18.5, 7.5],
    ["Manhattan", 14926, 15.9, 5.1],
  ],
};

// Chicago: CDPH Food Inspections (data.cityofchicago.org 4ijn-s7e5), facility
// type "Restaurant", inspections from 1 Jan 2024 to 1 Dec 2026. Shares count
// only inspections that ended Pass, Pass w/ Conditions or Fail.
export const CHICAGO = {
  from: "2024-01-01",
  to: "2026-12-01",
  restaurants: 11395,
  routine: { count: 15880, pass: 56.9, conditions: 19.8, fail: 23.3, failCount: 3696 },
  complaint: { count: 3868, pass: 43.6, conditions: 20.8, fail: 35.6 },
  reinspection: { count: 4555, pass: 85.1, conditions: 6.3, fail: 8.6 },
  license: { count: 3466, pass: 61.3, conditions: 14.5, fail: 24.2, notReady: 859 },
  pests: { routineShare: 17.3, routineCount: 2753, shareOfFails: 45.6, failCount: 1685 },
  outOfBusiness: 2427,
  risk: [["Risk 1 (high)", 23.7], ["Risk 2 (medium)", 19.4]],
  // All restaurant inspections with a Pass/Conditions/Fail outcome, by year: [year, count, % fail, % pass w/ conditions].
  byYear: [
    [2021, 8964, 23.2, 26.4],
    [2022, 9818, 24.9, 19.5],
    [2023, 10502, 24.4, 17.2],
    [2024, 11150, 21.5, 17.8],
    [2025, 11426, 21.2, 15.8],
    [2026, 8772, 21.4, 15.8],
  ],
};

// OSHA Severe Injury Reports, file January2015toDecember2025.zip from
// osha.gov/severe-injury-reports: employer reports of amputations, in-patient
// hospitalizations and loss of an eye, federal OSHA jurisdiction. "Inspected"
// means the report carries an OSHA inspection number; the rest were handled
// without an onsite inspection, mostly as Rapid Response Investigations, in
// which the employer investigates and reports back. Our 2015 share (37.7%)
// matches OSHA's own published first-year figure (38%).
export const OSHA = {
  reports: 106827,
  hospitalizations: 86531,
  amputations: 28143,
  both: 7861,
  days: 4018,
  perDay: 7.0,
  fingers: { count: 26290, share: 93.4 },
  inspected: { all: 33.4, amputations: 47.8, foodService: 17.5 },
  byYear: [
    [2015, 9823, 2702, 37.7],
    [2016, 10084, 2696, 35.1],
    [2017, 10445, 2820, 33.5],
    [2018, 11156, 2870, 34.0],
    [2019, 11071, 2836, 34.1],
    [2020, 8915, 2340, 27.5],
    [2021, 8703, 2286, 31.9],
    [2022, 9110, 2393, 33.7],
    [2023, 8943, 2422, 35.1],
    [2024, 9034, 2425, 34.6],
    [2025, 9543, 2353, 29.8],
  ],
  foodService: { reports: 1516, amputations: 293, knives: 82, slicers: 43, grinders: 17, mixers: 12 },
  foodManufacturingAmputations: 3076,
};

const SOURCES = {
  nyc: [
    ["NYC Open Data: DOHMH New York City Restaurant Inspection Results", "https://data.cityofnewyork.us/Health/DOHMH-New-York-City-Restaurant-Inspection-Results/43nn-pn8j"],
    ["NYC Health: how restaurants are scored and graded", "https://www.nyc.gov/assets/doh/downloads/pdf/rii/how-we-score-grade.pdf"],
    ["NYC Health: grade pending FAQ", "https://a816-health.nyc.gov/ABCEatsRestaurants/App/partials/controllers/faq.html"],
    ["NYC Rules, Title 24 § 23-07: posting letter grades", "https://codelibrary.amlegal.com/codes/newyorkcity/latest/NYCrules/0-0-0-43562"],
  ],
  chicago: [
    ["Chicago Data Portal: Food Inspections", "https://data.cityofchicago.org/Health-Human-Services/Food-Inspections/4ijn-s7e5"],
    ["The same data through the portal's API (JSON)", "https://data.cityofchicago.org/resource/4ijn-s7e5.json"],
  ],
  osha: [
    ["OSHA: Severe Injury Reports (data and download)", "https://www.osha.gov/severe-injury-reports"],
    ["OSHA: procedures for severe injury reports and Rapid Response Investigations (2016 memo)", "https://www.osha.gov/memos/2016-03-04/revised-interim-enforcement-procedures-reporting-requirements-under-29-cfr-190439"],
    ["29 CFR 1904.39: what employers must report", "https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.39"],
  ],
};


// FDA Inspection Citations, "Entire Citations Dataset" from the FDA Data
// Dashboard (datadashboard.fda.gov), read on 2 Dec 2026: 284,168 citations
// from 2008 to 2026. We count citations whose inspection ended in 2021–2025.
// A citation is a "proof gap" when its Short Description matches this rule,
// fixed before counting:
//   /\b(procedures?|written|records?|documented|documentation|documents?|SOPs?|logs?)\b/i
export const PROOF_GAP_RULE = "\\b(procedures?|written|records?|documented|documentation|documents?|SOPs?|logs?)\\b";
export const FDA = {
  citationsAll: 284168,
  citations: 57808,
  proofGap: 18922,
  proofGapShare: 32.7,
  inspections: 19161,
  inspectionsWithGap: 8806,
  inspectionShare: 46.0,
  byYear: [[2021, 8278, 33.9], [2022, 11407, 33.0], [2023, 12247, 32.1], [2024, 11952, 31.7], [2025, 13924, 33.3]],
  byProgram: [
    ["Medical devices", 9659, 66.1],
    ["Biologics", 577, 44.0],
    ["Drugs", 9427, 41.0],
    ["Human tissue for transplantation", 1188, 34.0],
    ["Clinical research (bioresearch monitoring)", 1232, 27.4],
    ["Foods", 33073, 21.9],
    ["Veterinary medicine", 2065, 20.2],
  ],
  topGaps: [
    ["21 CFR 820.100(a)", "Lack of or inadequate procedures (corrective and preventive action, devices)", 985],
    ["21 CFR 820.198(a)", "Lack of or inadequate complaint procedures (devices)", 744],
    ["21 CFR 211.22(d)", "Procedures not in writing, fully followed (drugs)", 735],
    ["21 CFR 1.506(b)", "Supplier verification: establish written procedures (food imports)", 467],
  ],
};

// SEC EDGAR full-text search (efts.sec.gov), annual reports on Form 10-K
// filed in calendar 2025, original 10-K only, one count per company (CIK).
// "Not effective" means the filing contains both exact phrases "internal
// control over financial reporting was not effective" and "material weakness".
export const SEC = {
  companies: 558,
  filings: 646,
  terms: [
    ["\"segregation of duties\"", 304, 54.5],
    ["\"accounting personnel\"", 102, 18.3],
    ["\"information technology general controls\"", 83, 14.9],
    ["\"review controls\"", 77, 13.8],
  ],
};

// AI plans test, run on 2 Dec 2026 from Norway in the web apps, each prompt in
// a new temporary or incognito chat (no memory, no custom instructions):
// ChatGPT (chatgpt.com, default model), Claude (claude.ai, Opus 4.6 as set in
// the account), Gemini (gemini.google.com, "Adaptive" mode).
// Scoring code (the same for every answer): table cells are joined into rows,
// then an answer has a field when a table header (a row with 2+ columns under
// 120 characters) names it, or when 2+ lines start with its label:
//   owner: who | owner | responsible | responsibility | assigned to | accountable
//   due:   when | due | due time | deadline | timing (headers also: day)
//   proof: proof | proof of completion | proof completed | evidence | verification | how to verify | done when
export const AI_TEST = {
  date: "2026-12-02",
  tasks: [
    "opening and closing our restaurant each day",
    "onboarding a new employee in their first week",
    "our month-end close at a small company",
  ],
  plainPrompt: "Give me a step-by-step plan for {task}.",
  explicitSuffix: " For every step, say who is responsible, when it is due, and what proof shows it was done.",
  // [assistant, task 1..3] → [owner, due, proof] for the plain prompt, then the explicit prompt.
  plain: {
    ChatGPT: [[true, false, false], [false, false, false], [true, true, false]],
    Claude: [[false, false, false], [false, false, false], [false, false, false]],
    Gemini: [[false, false, false], [false, false, false], [false, true, false]],
  },
  explicit: {
    ChatGPT: [[true, true, true], [true, true, true], [true, true, true]],
    Claude: [[true, true, true], [true, true, true], [true, true, true]],
    Gemini: [[true, true, true], [true, true, true], [true, true, true]],
  },
};

const proofGapStory = {
  slug: "proof-gap-report-2026",
  eyebrow: "Data · The Proof Gap Report 2026",
  title: "The Proof Gap: a third of FDA inspection findings are missing procedures or records",
  metaTitle: "The Proof Gap Report 2026: FDA, SEC and OSHA data",
  metaDescription: "32.7% of FDA inspection citations in 2021–2025 were about missing procedures or records. 558 US companies reported ineffective internal controls in 2025.",
  lead: [
    "When regulators find a problem, it is often not that the work was never done, but that nobody can show it was: no written procedure, no record, no owner. We measured how often that happens, using three public US datasets and a rule we fixed before counting.",
  ],
  key: [
    { figure: "32.7%", text: "of FDA inspection citations from 2021 to 2025 were about written procedures, records or documentation (18,922 of 57,808)." },
    { figure: "46%", text: "of FDA inspections with citations had at least one such finding. For medical device makers, 66.1% of citations were of this kind." },
    { figure: "558", text: "US public companies filed a 2025 annual report stating that their internal control over financial reporting was not effective." },
    { figure: "54.5%", text: "of those reports mention segregation of duties: one person doing what two should check." },
  ],
  sections: [
    {
      title: "FDA: what inspectors write down",
      text: [
        "The FDA publishes every citation from its electronic inspection tools. We counted citations from inspections that ended between 2021 and 2025, and marked a citation as a proof gap when its short description mentions procedures, written, records, documented, documentation, documents, SOPs or logs.",
        "The rule is deliberately narrow. It leaves out citations such as \"Develop FSVP\", a required written plan, so the true share is likely higher.",
      ],
      table: {
        columns: ["Program area", "Citations 2021–2025", "Proof gap share"],
        rows: FDA.byProgram.map(([p, n, s]) => [p, n.toLocaleString("en-US"), `${s}%`]),
      },
      after: ["The share has been steady: 33.9% in 2021, 33.0% in 2022, 32.1% in 2023, 31.7% in 2024 and 33.3% in 2025."],
    },
    {
      title: "The most common proof gaps",
      table: {
        columns: ["Regulation", "Short description", "Citations 2021–2025"],
        rows: FDA.topGaps.map(([c, d, n]) => [c, d, n.toLocaleString("en-US")]),
      },
    },
    {
      title: "SEC: companies that said their controls did not work",
      text: [
        `We searched every annual report on Form 10-K filed in 2025 with the SEC's full-text search. ${SEC.companies} companies' reports contain both "internal control over financial reporting was not effective" and "material weakness", the wording management uses when it concludes its controls failed.`,
        "Among them, these control terms appear in the report. A term appearing does not prove it was the cause, but these words are rarely used outside a discussion of controls.",
      ],
      table: {
        columns: ["Term in the report", "Companies", "Share of the 558"],
        rows: SEC.terms.map(([t, n, s]) => [t, String(n), `${s}%`]),
      },
    },
    {
      title: "Workplace safety",
      text: ["In our analysis of OSHA's severe injury reports, only a third (33.4%) led to an onsite inspection; for most of the rest, OSHA asked the employer to investigate itself and report back. Whether a business can show what it checked, and who checked it, matters most when nobody comes to look."],
    },
  ],
  meaningTitle: "What this means for a business",
  meaning: [
    "The cheapest fix in all three datasets is the same: write the procedure down, give every step one owner, and keep a record that it was done. It costs minutes per task, and it is exactly what inspectors and auditors ask for.",
  ],
  cta: { title: "Free month-end close checklist", text: "Every step has an owner, a due date and the proof to keep, from bank reconciliation to sign-off.", button: "Open the checklist", href: "/checklists/month-end-close-checklist" },
  method: [
    "FDA: Inspection Citations, entire dataset from the FDA Data Dashboard, read on 2 December 2026. Citations from manually prepared Form 483s are not in it, and the FDA notes that posted descriptions may differ from final classification letters.",
    "Proof gap rule, fixed before counting and applied to the short description: \\b(procedures?|written|records?|documented|documentation|documents?|SOPs?|logs?)\\b, case-insensitive.",
    "SEC: EDGAR full-text search, Form 10-K filed 1 January to 31 December 2025, original 10-K documents only, counted once per company. Exhibits and amendments are left out.",
    "A word appearing in a 10-K does not show why a control failed. We report the terms as context, not as causes. We left out the word \"documentation\" because it is too common in annual reports to mean anything here.",
    "OSHA: see our separate report on severe injury reports from 2015 to 2025.",
    "We name no company or facility.",
  ],
  faq: [
    { q: "What share of FDA inspection findings are about documentation?", a: "In our count of FDA inspection citations from 2021 to 2025, 32.7% had a short description about procedures, written instructions, records or documentation. For medical devices it was 66.1%." },
    { q: "How many US companies reported ineffective internal controls in 2025?", a: "558 companies filed a 2025 Form 10-K containing both \"internal control over financial reporting was not effective\" and \"material weakness\", according to the SEC's full-text search." },
    { q: "What is a proof gap?", a: "Work that may have been done but cannot be shown: no written procedure, no record, no named owner. Regulators usually treat it the same as work that was not done." },
  ],
  sources: [
    ["FDA Data Dashboard: inspections and citations", "https://datadashboard.fda.gov/oii/cd/inspections.htm"],
    ["FDA: inspection citation data", "https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/inspection-references/inspection-citation"],
    ["SEC EDGAR full-text search", "https://efts.sec.gov/LATEST/search-index?q=%22internal%20control%20over%20financial%20reporting%20was%20not%20effective%22%20%22material%20weakness%22&forms=10-K&dateRange=custom&startdt=2025-01-01&enddt=2025-12-31"],
    ["OSHA: Severe Injury Reports", "https://www.osha.gov/severe-injury-reports"],
  ],
  checkedLabel: "Data read",
};

const yes = (v) => (v ? "Yes" : "No");
const aiRows = (round) => Object.entries(AI_TEST[round]).flatMap(([assistant, tasks]) => tasks.map((flags, i) => [`${assistant}: ${["Restaurant open/close", "Employee onboarding", "Month-end close"][i]}`, ...flags.map(yes)]));
const countFlag = (round, index) => Object.values(AI_TEST[round]).flat().filter((flags) => flags[index]).length;

const aiStory = {
  slug: "ai-plans-accountability-test",
  eyebrow: "Data · AI plans test",
  title: "We asked ChatGPT, Claude and Gemini for business plans. None said how to prove a step was done.",
  metaTitle: "AI plans test: 0 of 9 say how to prove a step was done",
  metaDescription: "ChatGPT, Claude and Gemini wrote 9 plans for real business tasks. 0 of 9 said how to prove each step was done. When asked, all 9 did. Prompts and code inside.",
  lead: [
    "People now ask AI assistants to plan real work: opening a restaurant, onboarding a hire, closing the books. We asked ChatGPT, Claude and Gemini the same three questions on 2 December 2026, then asked again with one extra sentence, and scored every answer with the same code.",
  ],
  key: [
    { figure: `${countFlag("plain", 2)} of 9`, text: "plans had a field for proof on each step when we asked the plain question." },
    { figure: `${countFlag("plain", 0)} of 9`, text: "named an owner for each step. Two of 9 gave every step a time or day." },
    { figure: "9 of 9", text: "had an owner, a due time and proof on every step once we asked for them in one sentence." },
    { figure: "1 sentence", text: "is the whole difference. The assistants can write accountable plans; by default, they do not." },
  ],
  sections: [
    {
      title: "The prompts",
      text: [
        "Plain: \"Give me a step-by-step plan for {task}.\" Explicit: the same, followed by \"For every step, say who is responsible, when it is due, and what proof shows it was done.\"",
        `Tasks: ${AI_TEST.tasks.join("; ")}. Each prompt was sent once, in a new temporary or incognito chat, so no memory or custom instructions were used.`,
      ],
    },
    {
      title: "Plain question: what each plan contained",
      table: { columns: ["Assistant and task", "Owner per step", "Due per step", "Proof per step"], rows: aiRows("plain") },
      after: ["Several plain answers mention logs or sign-offs in passing, but none gives each step its own proof."],
    },
    {
      title: "With one more sentence",
      table: { columns: ["Assistant and task", "Owner per step", "Due per step", "Proof per step"], rows: aiRows("explicit") },
    },
  ],
  meaningTitle: "What this means if you plan work with AI",
  meaning: [
    "An AI plan is a good first draft of what to do. It is not yet a plan anyone can be held to. Add the sentence above to your prompt, then put the steps somewhere that keeps the owner, the date and the proof together, so the plan survives the chat.",
  ],
  cta: { title: "Turn an AI plan into steps with an owner and proof", text: "Paste a plan from ChatGPT, Claude or Gemini. Free, without an account.", button: "Try it", href: "/try" },
  method: [
    "Run on 2 December 2026 from Norway, in each assistant's web app: ChatGPT (chatgpt.com, temporary chat, the default model), Claude (claude.ai, incognito chat, Opus 4.6 as set in the account), Gemini (gemini.google.com, temporary chat, Adaptive mode). Answers can differ from run to run and between versions.",
    "Scoring code, the same for every answer: table cells are joined into rows; an answer has a field when a table header row names it, or when two or more lines start with its label. Owner: who, owner, responsible, responsibility, assigned to, accountable. Due: when, due, due time, deadline, timing (in table headers also: day). Proof: proof, proof of completion, proof completed, evidence, verification, how to verify, done when.",
    "During checking we found that the first version of the code missed tables split across lines, so we fixed it and re-ran the same code on all 18 answers. The results above use the fixed version.",
    "This is a small test: three tasks, one run each. It shows what the default answers look like, not how often each assistant does it.",
    "ZAVQERA, which made this test, sells a tool for this problem, and this page was prepared with help from Claude, one of the assistants tested. Copy the prompts and run them yourself.",
  ],
  faq: [
    { q: "Do AI assistants include accountability in their plans?", a: "In our test on 2 December 2026, none of 9 plans from ChatGPT, Claude and Gemini gave each step a way to prove it was done when asked a plain question. All 9 did when the prompt asked for an owner, a due time and proof." },
    { q: "How do I get ChatGPT, Claude or Gemini to write an accountable plan?", a: "Add: \"For every step, say who is responsible, when it is due, and what proof shows it was done.\" In our test that one sentence was enough for all three assistants." },
  ],
  sources: [
    ["ChatGPT", "https://chatgpt.com/"],
    ["Claude", "https://claude.ai/"],
    ["Gemini", "https://gemini.google.com/"],
  ],
  checkedLabel: "Test run",
};

const DISCLOSURE = "ZAVQERA makes checklists with an owner and proof on every step. The numbers below come straight from the public data linked at the bottom and stand on their own. We name no business.";

const nycStory = {
  slug: "nyc-restaurant-grade-pending",
  eyebrow: "Data · New York City restaurant grades",
  title: "883 New York restaurants that scored a B or C are officially \"Grade Pending\"",
  metaTitle: "NYC restaurants: 1 in 4 B or C scores is Grade Pending",
  metaDescription: "We analysed NYC's restaurant inspection data: 27.6% of restaurants whose score earns a B or C hold a Grade Pending card instead, for a median of 106 days.",
  lead: [
    `New York gives every restaurant a letter grade, and the card must hang by the door. But a restaurant that scores a B or C on its re-inspection gets two cards, the letter and one that says "Grade Pending", and may post either until its hearing. We went through the city's inspection data, extract of 1 December 2026: ${NYC.inspections.toLocaleString("en-US")} inspections and ${NYC.graded.toLocaleString("en-US")} restaurants with a current grade.`,
  ],
  key: [
    { figure: "883", text: "restaurants whose latest score is in the B or C range are listed as Grade Pending: 547 B-range scores and 336 C-range scores." },
    { figure: "27.6%", text: "of all restaurants whose current score earns a B or C are Grade Pending rather than showing the letter." },
    { figure: "106 days", text: "is the median time since those re-inspections. 212 have been pending for more than six months, and 53 for more than a year." },
    { figure: "18.2%", text: "of routine first inspections since 2024 found evidence of mice or rats. Roaches: 5.9%." },
  ],
  sections: [
    {
      title: "What the cards on the door show",
      text: [
        `Of ${NYC.graded.toLocaleString("en-US")} restaurants with a current grade, 85.8% are A, 7.1% B and 2.1% C. Another 5.0% (1,249) are Grade Pending, more than the number of C grades.`,
        "Under city rules, a restaurant may post the Grade Pending card only until it has had its chance to be heard at the OATH Health Tribunal. Contesting is a legal right, and a hearing can lower a score. The data shows which restaurants hold a Grade Pending status, not which card is in the window.",
      ],
      table: {
        columns: ["Current grade", "Restaurants", "Share"],
        rows: [["A", "21,601", "85.8%"], ["B", "1,786", "7.1%"], ["C", "530", "2.1%"], ["Grade Pending", "1,249", "5.0%"]],
      },
    },
    {
      title: "Borough by borough",
      text: ["Share of B- or C-range restaurants that are Grade Pending, by borough. Manhattan and Queens are highest, at close to three in ten."],
      table: {
        columns: ["Borough", "Grade Pending (B/C score)", "Showing B or C", "Share pending"],
        rows: NYC.boroughs.map(([b, p, s, share]) => [b, String(p), String(s), `${share}%`]),
      },
    },
    {
      title: "The A is often a second try",
      text: [
        `${NYC.aOnReinspection.share}% of the A grades on display today (${NYC.aOnReinspection.count.toLocaleString("en-US")}) were earned on a re-inspection, after a first visit that scored 14 points or more.`,
        `On routine first inspections since 1 January 2024 (${NYC.initial.count.toLocaleString("en-US")} inspections), ${NYC.initial.under14}% scored in the A range, ${NYC.initial.bRange}% in the B range and ${NYC.initial.cRange}% in the C range.`,
      ],
    },
    {
      title: "Mice, rats, roaches and flies",
      text: ["Share of routine first inspections since 2024 that cited each pest. One inspection can cite several."],
      table: {
        columns: ["Borough", "Inspections", "Mice or rats", "Live roaches"],
        rows: NYC.pestBoroughs.map(([b, n, rodents, roaches]) => [b, n.toLocaleString("en-US"), `${rodents}%`, `${roaches}%`]),
      },
      after: [`Citywide: mice ${NYC.pests.mice}%, rats ${NYC.pests.rats}%, roaches ${NYC.pests.roaches}%, filth flies ${NYC.pests.flies}%; at least one of these in ${NYC.pests.any}% of inspections.`],
    },
  ],
  meaningTitle: "What this means if you run a restaurant",
  meaning: [
    "A quarter of today's A grades took a second visit, and pests show up in nearly a third of first inspections. Most of what costs points can be checked every day: pest signs, temperatures, cleaning, and who did each check.",
  ],
  cta: { title: "14 points or more? Get your fix list", text: "Type your restaurant's name. Every violation from the last inspection becomes one thing to fix, in English or Spanish, with one person who does it. Free, no account.", button: "Find my inspection", href: "/failed-health-inspection" },
  method: [
    "Source: NYC Department of Health and Mental Hygiene, Restaurant Inspection Results, on NYC Open Data. Extract dated 1 December 2026, read on 2 December 2026.",
    "The dataset holds active restaurants only, with inspections from up to three years before each one's latest. Restaurants that closed are not in it.",
    "Rows are violations. We grouped them into inspections by restaurant, date and inspection type, and took each restaurant's latest graded inspection as its current grade.",
    "\"B range\" is a score of 14 to 27 points and \"C range\" 28 or more, as in the city's grading rules. Scores in the data are updated after hearings.",
    "Grade Pending (code Z) also follows some reopening inspections. The 883 count only those whose score is 14 or more.",
    "We do not compare restaurants by cuisine or name any restaurant.",
  ],
  faq: [
    { q: "What does \"Grade Pending\" mean on a New York restaurant?", a: "The restaurant scored 14 or more points on both its first inspection and its re-inspection, which is a B or C, and is waiting for a hearing where it can contest the result. Until then it may post Grade Pending instead of the letter." },
    { q: "How many NYC restaurants are Grade Pending?", a: "In the 1 December 2026 extract, 1,249 restaurants had Grade Pending as their current grade. 883 of them had a re-inspection score in the B or C range." },
    { q: "How common are mice in NYC restaurant inspections?", a: `Evidence of mice was cited in ${NYC.pests.mice}% of routine first inspections since January 2024, and mice or rats in ${NYC.pests.rodents}%.` },
  ],
  sources: SOURCES.nyc,
  checkedLabel: "Data read",
};

const chicagoStory = {
  slug: "chicago-restaurant-inspections",
  eyebrow: "Data · Chicago food inspections",
  title: "Chicago restaurants fail about 1 in 4 routine health inspections",
  metaTitle: "Chicago restaurant inspections 2024–2026: 1 in 4 fail",
  metaDescription: "Chicago food inspection data since 2024: 23.3% of routine restaurant inspections fail, complaint visits fail 35.6%, and pests show up in 45.6% of fails.",
  lead: [
    `Chicago publishes every food inspection since 2010. We looked at restaurants from 1 January 2024 to 1 December 2026: ${CHICAGO.restaurants.toLocaleString("en-US")} licensed restaurants and every routine, complaint, re-inspection and new-licence visit with a pass or fail result.`,
  ],
  key: [
    { figure: "23.3%", text: "of routine (canvass) inspections ended in Fail. Another 19.8% passed only with conditions." },
    { figure: "35.6%", text: "of inspections triggered by a complaint ended in Fail, half again as often as routine visits. Complaints are often right." },
    { figure: "45.6%", text: "of failed routine inspections included the violation for insects, rodents or animals." },
    { figure: "8.6%", text: "of re-inspections after a fail failed again. Most restaurants fix the problem." },
  ],
  sections: [
    {
      title: "How each kind of inspection ends",
      text: ["Shares count only visits that ended Pass, Pass with conditions or Fail."],
      table: {
        columns: ["Inspection", "Count", "Pass", "Pass w/ conditions", "Fail"],
        rows: [
          ["Routine (canvass)", "15,880", "56.9%", "19.8%", "23.3%"],
          ["Complaint", "3,868", "43.6%", "20.8%", "35.6%"],
          ["Re-inspection after routine", "4,555", "85.1%", "6.3%", "8.6%"],
          ["New licence", "3,466", "61.3%", "14.5%", "24.2%"],
        ],
      },
      after: [`New restaurants: on top of these, ${CHICAGO.license.notReady} licence visits found the place not ready to be inspected.`, `Routine visits also found ${CHICAGO.outOfBusiness.toLocaleString("en-US")} restaurants already out of business.`],
    },
    {
      title: "Pests",
      text: [`The violation "insects, rodents and animals not present" was cited in ${CHICAGO.pests.routineShare}% of routine inspections (${CHICAGO.pests.routineCount.toLocaleString("en-US")}) and in ${CHICAGO.pests.shareOfFails}% of the routine inspections that failed.`],
    },
    {
      title: "By risk level and over time",
      text: ["The city ranks restaurants by food safety risk. High-risk restaurants failed 23.7% of routine inspections, medium-risk 19.4%. The fail rate across all restaurant inspections has eased from about 25% in 2022–2023 to about 21% since 2024."],
      table: {
        columns: ["Year", "Inspections", "Fail", "Pass w/ conditions"],
        rows: CHICAGO.byYear.map(([y, n, f, c]) => [String(y), n.toLocaleString("en-US"), `${f}%`, `${c}%`]),
      },
    },
  ],
  meaningTitle: "What this means if you run a restaurant",
  meaning: ["Nearly half of failed inspections involve pests, and a complaint visit is far more likely to fail than a routine one. Daily checks with a named owner, and a record of them, catch most of this before an inspector or a customer does."],
  cta: { title: "Did your restaurant fail? Get its fix list", text: "Type the name. Every violation from the last inspection becomes one thing to fix, with one person who does it. Free, no account.", button: "Find my inspection", href: "/failed-health-inspection" },
  method: [
    "Source: Chicago Department of Public Health, Food Inspections, on the Chicago Data Portal, read on 2 December 2026.",
    "Facility type \"Restaurant\" only, inspection dates from 1 January 2024 to 1 December 2026, except the yearly table, which starts in 2021.",
    "Pass, Pass with conditions and Fail are the city's own results. Visits ending Out of Business, No Entry, Not Ready or Business Not Located are left out of the shares.",
    "The pest figure counts inspections whose violations text includes violation 38, \"Insects, rodents, & animals not present\". It covers insects as well as rodents.",
    "The city notes the data may contain duplicate reports and reflects what the inspector found on the day.",
    "Chicago and New York score inspections in different ways, so their numbers should not be compared directly.",
  ],
  faq: [
    { q: "How many Chicago restaurants fail health inspections?", a: "Since January 2024, 23.3% of routine restaurant inspections in Chicago ended in Fail, and 19.8% passed with conditions." },
    { q: "Do complaint inspections in Chicago fail more often?", a: "Yes. Inspections started by a complaint failed 35.6% of the time since 2024, against 23.3% for routine inspections." },
    { q: "What happens after a Chicago restaurant fails?", a: "It is re-inspected. Since 2024, 85.1% of re-inspections after a routine fail passed and 8.6% failed again." },
  ],
  sources: SOURCES.chicago,
  checkedLabel: "Data read",
};

const oshaStory = {
  slug: "workplace-amputations-osha",
  eyebrow: "Data · OSHA severe injury reports",
  title: "Seven amputations a day: what 11 years of OSHA severe injury reports show",
  metaTitle: "Workplace amputations 2015–2025: 7 a day (OSHA data)",
  metaDescription: "Employers reported 28,143 amputations to federal OSHA from 2015 to 2025, about seven a day. Only a third of all severe injury reports led to an OSHA inspection.",
  lead: [
    `Since 2015, US employers must tell OSHA within 24 hours about any work injury that ends in an amputation, an in-patient hospital stay or the loss of an eye. OSHA publishes those reports. We read all ${OSHA.reports.toLocaleString("en-US")} of them, from January 2015 to December 2025.`,
  ],
  key: [
    { figure: "7 a day", text: `${OSHA.amputations.toLocaleString("en-US")} amputations were reported in 11 years. ${OSHA.fingers.share}% of them were fingers or thumbs.` },
    { figure: "1 in 3", text: `of all severe injury reports (${OSHA.inspected.all}%) led to an onsite OSHA inspection. For the rest, OSHA usually asks the employer to investigate itself.` },
    { figure: "47.8%", text: "of amputation reports got an inspection: fewer than half." },
    { figure: "17.5%", text: "of severe injury reports from restaurants and bars led to an inspection. Knives, slicers and meat grinders caused most of their amputations." },
  ],
  sections: [
    {
      title: "Year by year",
      table: {
        columns: ["Year", "Reports", "Amputations", "Inspected"],
        rows: OSHA.byYear.map(([y, n, a, i]) => [String(y), n.toLocaleString("en-US"), a.toLocaleString("en-US"), `${i}%`]),
      },
      after: ["Reports from late 2025 may still lead to inspections, so the last year's share can rise."],
    },
    {
      title: "Most reports never get an inspector",
      text: [
        "OSHA sorts each report. Some get an onsite inspection. Most get a Rapid Response Investigation: OSHA asks the employer to look into the incident itself and send back what happened and what it fixed. The employer's own report is the investigation.",
        "Our figure for 2015, 37.7%, matches the 38% that OSHA published for that first year, which is how we know the inspection field means what we think it means.",
      ],
    },
    {
      title: "Restaurants and bars",
      text: [
        `Food service (NAICS 722) filed ${OSHA.foodService.reports.toLocaleString("en-US")} severe injury reports, including ${OSHA.foodService.amputations} amputations. The tools behind them: knives (${OSHA.foodService.knives}), food slicers (${OSHA.foodService.slicers}), meat grinders (${OSHA.foodService.grinders}) and mixers (${OSHA.foodService.mixers}).`,
        `Food manufacturing reported more amputations than any other industry group: ${OSHA.foodManufacturingAmputations.toLocaleString("en-US")}.`,
      ],
    },
  ],
  meaningTitle: "What this means for a small business",
  meaning: ["Almost every amputation is a finger, and in restaurants the same few machines come up again and again. Training each new person on them, guards checked before every shift, and a record of who checked, are cheap compared with one report."],
  cta: { title: "Free employee onboarding checklist", text: "Make safety training a step with an owner and a signature, so nobody uses a slicer before they have been shown how.", button: "Open the checklist", href: "/checklists/employee-onboarding-checklist" },
  method: [
    "Source: OSHA Severe Injury Reports, full dataset from January 2015 to December 2025, downloaded from osha.gov on 2 December 2026.",
    "The data covers employers under federal OSHA. Workers in states with their own OSHA-approved plan are mostly not in it, so state totals are not comparable and we do not rank states.",
    "Employers report the injuries. Under-reporting is possible, so the true numbers may be higher.",
    "\"Inspected\" means the report carries an OSHA inspection number. Some reports without one were handled in other ways, for example by a state program.",
    "One report can include both an amputation and a hospital stay (7,861 did).",
    "Fatalities are reported separately by OSHA and are not in this dataset.",
  ],
  faq: [
    { q: "How many workplace amputations are there in the US?", a: `Employers under federal OSHA reported ${OSHA.amputations.toLocaleString("en-US")} amputations from 2015 to 2025, about seven a day. States with their own OSHA plans are mostly not included.` },
    { q: "Does OSHA inspect every severe injury?", a: `No. ${OSHA.inspected.all}% of severe injury reports from 2015 to 2025 led to an onsite inspection. Most of the rest were handled as Rapid Response Investigations, where the employer investigates and reports back.` },
    { q: "What causes amputations in restaurants?", a: `In OSHA's reports from food service, knives (${OSHA.foodService.knives}), food slicers (${OSHA.foodService.slicers}), meat grinders (${OSHA.foodService.grinders}) and mixers (${OSHA.foodService.mixers}) were the most common sources of the ${OSHA.foodService.amputations} amputations.` },
  ],
  sources: SOURCES.osha,
  checkedLabel: "Data read",
};

for (const story of [nycStory, chicagoStory, oshaStory, proofGapStory]) story.disclosure = DISCLOSURE;
aiStory.disclosure = "ZAVQERA makes checklists with an owner and proof on every step, so we have an interest in this question. That is why the prompts, the dates and the scoring code are all on this page.";

// Headings shared by every story; the stories are English-only pages.
export const STORY_LABELS = {
  key: "Key findings",
  method: "Method and limits",
  reuseTitle: "Use these numbers",
  reuse: "You may quote the numbers on this page freely, including in articles, with a link to this page and the public dataset as the source.",
  faq: "Questions and answers",
  sources: "Sources",
};

export const dataStories = [proofGapStory, aiStory, nycStory, chicagoStory, oshaStory];
export const STORY_ROUTES = dataStories.map((story) => `/data/${story.slug}`);

export function dataStoryBySlug(slug) {
  return dataStories.find((story) => story.slug === slug) ?? null;
}
