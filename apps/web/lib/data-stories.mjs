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
  cta: { title: "Free kitchen cleaning schedule", text: "Daily, weekly and monthly tasks, each with an owner and a photo as proof. Show the record to an inspector with one link.", button: "Open the schedule", href: "/checklists/kitchen-cleaning-schedule" },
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
  cta: { title: "Free restaurant opening and closing checklist", text: "Every step has an owner and the proof to keep, from fridge temperatures to pest checks. Repeat it every day.", button: "Open the checklist", href: "/checklists/restaurant-opening-closing-checklist" },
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

for (const story of [nycStory, chicagoStory, oshaStory]) story.disclosure = DISCLOSURE;

// Headings shared by every story; the stories are English-only pages.
export const STORY_LABELS = {
  key: "Key findings",
  method: "Method and limits",
  reuseTitle: "Use these numbers",
  reuse: "You may quote the numbers on this page freely, including in articles, with a link to this page and the public dataset as the source.",
  faq: "Questions and answers",
  sources: "Sources",
};

export const dataStories = [nycStory, chicagoStory, oshaStory];
export const STORY_ROUTES = dataStories.map((story) => `/data/${story.slug}`);

export function dataStoryBySlug(slug) {
  return dataStories.find((story) => story.slug === slug) ?? null;
}
