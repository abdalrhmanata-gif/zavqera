// Data reports: numbers we work out from open public data, published with
// the method and the source so anyone can check and quote them.
//
// Rules, checked by test/data-reports.test.mjs:
// - every number comes from the dataset named in `source`, downloaded on
//   `downloaded`; nothing is estimated or rounded up for effect;
// - only totals: no restaurant, company or person is named;
// - the limits of the data are said on the page, next to the numbers.
//
// Smilefjes: Mattilsynet's open data of every smilefjes inspection, the file
// https://smilefjes.mattilsynet.no/api/tilsyn.csv (CC BY 4.0), downloaded on
// 2 Dec 2026, last inspection in it dated 17 Nov 2026. "Bad" below means a
// strekmunn or sur munn (karakter 2 or 3); karakter 0 and 1 are a smile.
// tilsynsbesoektype 0 is an ordinary inspection and 1 a follow-up (6,102 of
// the 6,105 follow-ups come straight after a strekmunn or sur munn).

export const SMILEFJES_DOWNLOADED = "2026-12-02";
export const SMILEFJES_LAST_INSPECTION = "2026-11-17";

export const SMILEFJES_SOURCES = {
  data: "https://data.norge.no/en/datasets/288aa74c-e3d3-492e-9ede-e71503b3bfd9",
  file: "https://smilefjes.mattilsynet.no/api/tilsyn.csv",
  scheme: "https://www.mattilsynet.no/mat-og-drikke/forbrukere/smilefjesordningen",
  priorities: "https://mattilsynet.no/om-mattilsynet/arsrapport-for-mattilsynet-2024",
  license: "https://creativecommons.org/licenses/by/4.0/",
};

// The figures, once. Both languages read from here.
export const SMILEFJES = {
  inspections: 45217,
  places: 8712,
  ordinary: 39112,
  followUps: 6105,
  // Ordinary inspections since 2016, share by result (karakter 0, 1, 2, 3).
  resultShare: [45.9, 39.0, 14.0, 1.0],
  // Ordinary inspections per year: [count, % strekmunn or sur munn, % sur munn]. 2026 runs to 17 Nov.
  byYear: [
    [2016, 3772, 25.8, 0.9],
    [2017, 3744, 18.8, 0.8],
    [2018, 3575, 15.1, 1.3],
    [2019, 3570, 13.4, 1.0],
    [2020, 1980, 11.5, 1.2],
    [2021, 2577, 9.5, 0.6],
    [2022, 4725, 12.5, 0.8],
    [2023, 3266, 16.3, 1.5],
    [2024, 4236, 13.6, 1.1],
    [2025, 4007, 14.4, 0.9],
    [2026, 3660, 11.7, 1.0],
  ],
  // Ordinary inspections from 1 Jan 2022, postal towns with at least 150: [town, count, % bad].
  since2022: { ordinary: 19894, badShare: 13.6 },
  byTown: [
    ["Ålesund", 204, 2.9],
    ["Stavanger", 484, 5.4],
    ["Sandnes", 160, 7.5],
    ["Tromsø", 399, 8.8],
    ["Bodø", 176, 9.1],
    ["Skien", 178, 9.6],
    ["Trondheim", 686, 10.5],
    ["Sandefjord", 151, 11.9],
    ["Kongsberg", 156, 12.8],
    ["Kristiansand S", 420, 13.8],
    ["Drammen", 306, 14.1],
    ["Bergen", 822, 14.4],
    ["Oslo", 2897, 22.5],
  ],
  // Oslo against the rest of the country, ordinary inspections: [year, Oslo count, Oslo % bad, rest % bad].
  osloByYear: [
    [2022, 719, 27.4, 9.8],
    [2023, 461, 30.6, 14.0],
    [2024, 582, 19.9, 12.6],
    [2025, 658, 17.9, 13.7],
    [2026, 477, 16.6, 11.0],
  ],
  // Of ordinary inspections since 2022 that ended bad, the share where each area had a breach (one result can have several).
  causes: [
    ["premises", 78.4],
    ["food", 51.2],
    ["routines", 42.9],
    ["labelling", 22.1],
  ],
  // Next ordinary inspection after a bad one, and after a smile.
  afterBad: { pairs: 5154, badAgain: 31.9 },
  afterSmile: { pairs: 25246, bad: 10.8 },
  followUpSmile: 95.1,
  // Places with 3 or more ordinary inspections.
  repeat: { places: 5341, neverBad: 49.6, badTwiceOrMore: 25.5 },
  // First ordinary inspection of a place, from 2017.
  firstInspection: { places: 6173, bad: 13.1 },
};

const S = SMILEFJES;
const pctNb = (n) => `${String(n).replace(".", ",")} %`;
const pctEn = (n) => `${n}%`;
const intNb = (n) => n.toLocaleString("nb-NO").replace(/ /g, " ");
const intEn = (n) => n.toLocaleString("en-US");

const NB = {
  lang: "nb",
  slug: "smilefjes-statistikk",
  eyebrow: "Data · Mattilsynets smilefjes",
  title: "Smilefjes-statistikk: hva 45 000 tilsyn sier om norske serveringssteder",
  metaTitle: "Smilefjes-statistikk 2016–2026: by for by · Zavqera",
  metaDescription: "Alle 45 217 smilefjestilsyn fra Mattilsynet siden 2016, by for by. Oslo får strekmunn oftest, og én dårlig karakter gir tre ganger så stor risiko for neste.",
  lead: [
    `Mattilsynet legger ut alle smilefjestilsyn som åpne data. Vi lastet ned hele datasettet ${"2. desember 2026"}: ${intNb(S.inspections)} tilsyn på ${intNb(S.places)} serveringssteder, fra januar 2016 til 17. november 2026. Her er det vi fant, med metode og begrensninger.`,
    "Vi navngir ingen serveringssteder. Alle tall er totaler.",
  ],
  disclosure: "ZAVQERA lager sjekklister med ansvarlig og bevis på hvert steg, også for IK-mat. Tallene under er hentet rett fra Mattilsynets data og står på egne ben.",
  keyTitle: "Funnene i korte trekk",
  key: [
    { figure: pctNb(22.5), text: `av ordinære tilsyn i Oslo siden 2022 endte med strekmunn eller sur munn. I Stavanger var det ${pctNb(5.4)}, i Ålesund ${pctNb(2.9)}.` },
    { figure: "3×", text: `Etter én strekmunn eller sur munn endte neste ordinære tilsyn dårlig i ${pctNb(S.afterBad.badAgain)} av tilfellene, mot ${pctNb(S.afterSmile.bad)} etter et smilefjes.` },
    { figure: pctNb(78.4), text: "av de dårlige resultatene hadde brudd under «Lokaler og utstyr»: renhold, vedlikehold og skadedyr." },
    { figure: pctNb(S.followUpSmile), text: "av oppfølgingstilsynene endte med smilefjes. Det som blir påpekt, blir som regel rettet." },
  ],
  sections: {
    towns: {
      title: "By for by: Oslo skiller seg ut",
      text: [
        `Fra 2022 endte ${pctNb(S.since2022.badShare)} av ordinære tilsyn i hele landet med strekmunn eller sur munn. Tabellen viser poststeder med minst 150 ordinære tilsyn i perioden.`,
        "Oslo ligger høyest hvert eneste år fra 2022 til 2026, men gapet krymper: fra 27,4 % mot 9,8 % i resten av landet i 2022, til 16,6 % mot 11,0 % i 2026.",
      ],
      columns: ["Poststed", "Ordinære tilsyn", "Strekmunn eller sur munn"],
    },
    oslo: { title: "Oslo mot resten av landet, år for år", columns: ["År", "Tilsyn i Oslo", "Oslo", "Resten av landet"] },
    causes: {
      title: "Hva går galt?",
      text: [
        "Mattilsynet vurderer fire hovedområder. Et tilsyn får den dårligste karakteren som er gitt på ett av punktene. Tabellen viser hvor ofte hvert område hadde brudd når resultatet ble strekmunn eller sur munn (ett tilsyn kan ha brudd på flere områder).",
        "«Rutiner og ledelse» er blant annet internkontroll, farevurdering og opplæring. Det er papirarbeidet, og det var med i over fire av ti dårlige resultater.",
      ],
      labels: { premises: "Lokaler og utstyr", food: "Mathåndtering og tilberedning", routines: "Rutiner og ledelse", labelling: "Merking og sporbarhet" },
      columns: ["Område", "Andel av dårlige resultater"],
    },
    repeat: {
      title: "Én dårlig karakter kommer ofte igjen",
      text: [
        `Vi så på ${intNb(S.afterBad.pairs)} tilfeller der et ordinært tilsyn endte dårlig og stedet senere fikk et nytt ordinært tilsyn. ${pctNb(S.afterBad.badAgain)} endte dårlig igjen. Etter et smilefjes var andelen ${pctNb(S.afterSmile.bad)}.`,
        `Av ${intNb(S.repeat.places)} steder med minst tre ordinære tilsyn har ${pctNb(S.repeat.neverBad)} aldri fått strekmunn eller sur munn, mens ${pctNb(S.repeat.badTwiceOrMore)} har fått det to ganger eller mer.`,
        `Nye steder: ${pctNb(S.firstInspection.bad)} av første tilsyn (fra 2017) endte med strekmunn eller sur munn.`,
      ],
    },
    trend: {
      title: "Over tid: bedre enn i 2016",
      text: ["Andelen strekmunn og sur munn falt fra 25,8 % i 2016 til 11,7 % i 2026 (til 17. november). 2020 og 2021 hadde færre tilsyn enn vanlig."],
      columns: ["År", "Ordinære tilsyn", "Strekmunn eller sur munn", "Sur munn"],
    },
  },
  meaningTitle: "Hva betyr dette for et serveringssted?",
  meaning: [
    "De fleste brudd er ting som kan sjekkes hver dag eller hver uke: renhold, vedlikehold, temperaturer og at rutinene faktisk følges.",
    "Den sikreste veien til smilefjes er å gjøre de samme kontrollene fast, skrive ned hvem som gjorde dem, og ta vare på beviset til neste tilsyn.",
  ],
  ctaTitle: "Gratis IK-mat sjekkliste for smilefjestilsyn",
  ctaText: "10 steg etter Mattilsynets fire områder, med ansvarlig, frist og hva du tar vare på som bevis. Kan gjentas hver uke.",
  ctaButton: "Åpne sjekklisten",
  ctaHref: "/nb/checklists/ik-mat-sjekkliste-smilefjes",
  methodTitle: "Metode og begrensninger",
  method: [
    "Kilde: Mattilsynets åpne data for smilefjestilsyn (filen tilsyn.csv), lisens CC BY 4.0. Lastet ned 2. desember 2026.",
    "«Dårlig» betyr strekmunn (karakter 2) eller sur munn (karakter 3). Karakter 0 og 1 gir smilefjes.",
    "Der ikke annet står, teller vi ordinære tilsyn. Oppfølgingstilsyn kommer etter et dårlig resultat og ville trukket tallene.",
    "By er poststed i adressen. «Oslo» er derfor postadresser med poststed Oslo, ikke kommunen.",
    "Mattilsynet velger ikke tilsyn tilfeldig. I 2024 prioriterte de ned steder som hadde hatt smilefjes de siste fem årene. Forskjeller mellom byer og år kan derfor også handle om hvem som blir besøkt.",
    "6 av 45 224 rader hadde feil format og er utelatt.",
  ],
  reuseTitle: "Bruk tallene",
  reuse: "Tallene på denne siden kan brukes fritt, også i artikler, med lenke til denne siden og til Mattilsynet som kilde. Totalene ligger også som CSV.",
  csvLabel: "Last ned totalene (CSV)",
  sourcesTitle: "Kilder",
  sourceLabels: { data: "Datasettet på data.norge.no", file: "Filen tilsyn.csv", scheme: "Mattilsynet: slik fungerer smilefjesordningen", priorities: "Mattilsynets årsrapport 2024", license: "Lisens CC BY 4.0" },
  updatedLabel: "Data lastet ned",
  faqTitle: "Spørsmål og svar",
  faq: [
    { q: "Hvor mange serveringssteder får strekmunn?", a: `Av alle ordinære tilsyn siden 2016 endte ${pctNb(14.0)} med strekmunn og ${pctNb(1.0)} med sur munn. Resten fikk smilefjes.` },
    { q: "Hvilken by har flest strekmunn?", a: `Blant poststeder med minst 150 ordinære tilsyn siden 2022 har Oslo høyest andel strekmunn eller sur munn, ${pctNb(22.5)}. Ålesund har lavest, ${pctNb(2.9)}.` },
    { q: "Hva er den vanligste grunnen til strekmunn?", a: `Brudd under «Lokaler og utstyr» var med i ${pctNb(78.4)} av de dårlige resultatene siden 2022.` },
    { q: "Får man nytt tilsyn etter strekmunn?", a: `Ja. Etter at bruddet er rettet og Mattilsynet har fått beskjed, har stedet rett på nytt tilsyn. ${pctNb(S.followUpSmile)} av oppfølgingstilsynene i datasettet endte med smilefjes.` },
  ],
};

const EN = {
  lang: "en",
  slug: "norway-restaurant-hygiene-inspections",
  eyebrow: "Data · Norway's smiley inspections",
  title: "Norway's restaurant hygiene inspections: what 45,000 smiley results show",
  metaTitle: "Norway restaurant inspections 2016–2026, by city · Zavqera",
  metaDescription: "We analysed all 45,217 smiley-face hygiene inspections in Norway since 2016. Oslo fails most often, and one bad result makes the next three times as likely.",
  lead: [
    `Norway's food authority, Mattilsynet, publishes every restaurant hygiene inspection as open data and grades each one with a smiley: a smile, a straight mouth (strekmunn) or a sad mouth (sur munn). We downloaded the full dataset on 2 December 2026: ${intEn(S.inspections)} inspections of ${intEn(S.places)} places, from January 2016 to 17 November 2026.`,
    "We name no restaurant. Every number is a total.",
  ],
  disclosure: "ZAVQERA makes checklists with an owner and proof on every step, including for food safety. The numbers below come straight from Mattilsynet's data and stand on their own.",
  keyTitle: "Key findings",
  key: [
    { figure: pctEn(22.5), text: `of ordinary inspections in Oslo since 2022 ended with a straight or sad mouth. In Stavanger it was ${pctEn(5.4)}, in Ålesund ${pctEn(2.9)}.` },
    { figure: "3×", text: `After one bad result, the next ordinary inspection was bad again ${pctEn(S.afterBad.badAgain)} of the time, against ${pctEn(S.afterSmile.bad)} after a smile.` },
    { figure: pctEn(78.4), text: "of bad results included a breach under premises and equipment: cleaning, maintenance and pests." },
    { figure: pctEn(S.followUpSmile), text: "of follow-up inspections ended with a smile. What inspectors point out usually gets fixed." },
  ],
  sections: {
    towns: {
      title: "City by city: Oslo stands out",
      text: [
        `Since 2022, ${pctEn(S.since2022.badShare)} of ordinary inspections across Norway ended with a straight or sad mouth. The table shows postal towns with at least 150 ordinary inspections in that time.`,
        "Oslo is highest in every year from 2022 to 2026, but the gap is closing: from 27.4% against 9.8% in the rest of the country in 2022 to 16.6% against 11.0% in 2026.",
      ],
      columns: ["Postal town", "Ordinary inspections", "Straight or sad mouth"],
    },
    oslo: { title: "Oslo against the rest of Norway, year by year", columns: ["Year", "Inspections in Oslo", "Oslo", "Rest of Norway"] },
    causes: {
      title: "What goes wrong?",
      text: [
        "Inspectors assess four areas, and the inspection gets the worst grade given on any point. The table shows how often each area had a breach when the result was a straight or sad mouth (one inspection can have breaches in several areas).",
        "Routines and management covers internal control, hazard analysis and training: the paperwork. It was part of more than four in ten bad results.",
      ],
      labels: { premises: "Premises and equipment", food: "Food handling and preparation", routines: "Routines and management", labelling: "Labelling and traceability" },
      columns: ["Area", "Share of bad results"],
    },
    repeat: {
      title: "A bad result tends to come back",
      text: [
        `We looked at ${intEn(S.afterBad.pairs)} cases where an ordinary inspection ended bad and the place had another ordinary inspection later. ${pctEn(S.afterBad.badAgain)} ended bad again. After a smile, the share was ${pctEn(S.afterSmile.bad)}.`,
        `Of ${intEn(S.repeat.places)} places with at least three ordinary inspections, ${pctEn(S.repeat.neverBad)} never had a straight or sad mouth, while ${pctEn(S.repeat.badTwiceOrMore)} had one twice or more.`,
        `New places: ${pctEn(S.firstInspection.bad)} of first inspections (from 2017) ended with a straight or sad mouth.`,
      ],
    },
    trend: {
      title: "Over time: better than in 2016",
      text: ["The share of straight and sad mouths fell from 25.8% in 2016 to 11.7% in 2026 (to 17 November). 2020 and 2021 had fewer inspections than usual."],
      columns: ["Year", "Ordinary inspections", "Straight or sad mouth", "Sad mouth"],
    },
  },
  meaningTitle: "What this means for a restaurant",
  meaning: [
    "Most breaches are things that can be checked every day or week: cleaning, maintenance, temperatures and whether routines are actually followed.",
    "The surest way to a smile is to run the same checks on a schedule, write down who did them, and keep the proof for the next inspection.",
  ],
  ctaTitle: "Free restaurant opening and closing checklist",
  ctaText: "Every step has an owner and the proof to keep. Repeat it every day and show the record to an inspector with one link.",
  ctaButton: "Open the checklist",
  ctaHref: "/checklists/restaurant-opening-closing-checklist",
  methodTitle: "Method and limits",
  method: [
    "Source: Mattilsynet's open smiley inspection data (the file tilsyn.csv), licensed CC BY 4.0. Downloaded 2 December 2026.",
    "\"Bad\" means a straight mouth (grade 2) or a sad mouth (grade 3). Grades 0 and 1 give a smile.",
    "Unless stated, we count ordinary inspections. Follow-up inspections come after a bad result and would skew the numbers.",
    "City is the postal town in the address, so \"Oslo\" means addresses with the postal town Oslo, not the municipality.",
    "Inspections are not chosen at random. In 2024 Mattilsynet gave lower priority to places that had a smile for the past five years, so differences between cities and years can also reflect who gets visited.",
    "6 of 45,224 rows were malformed and left out.",
  ],
  reuseTitle: "Use these numbers",
  reuse: "You may use the numbers on this page freely, including in articles, with a link to this page and Mattilsynet as the source. The totals are also available as CSV.",
  csvLabel: "Download the totals (CSV)",
  sourcesTitle: "Sources",
  sourceLabels: { data: "The dataset on data.norge.no", file: "The file tilsyn.csv", scheme: "Mattilsynet: how the smiley scheme works (Norwegian)", priorities: "Mattilsynet annual report 2024 (Norwegian)", license: "Licence CC BY 4.0" },
  updatedLabel: "Data downloaded",
  faqTitle: "Questions and answers",
  faq: [
    { q: "How many restaurants in Norway fail a hygiene inspection?", a: `Of all ordinary inspections since 2016, ${pctEn(14.0)} ended with a straight mouth and ${pctEn(1.0)} with a sad mouth. The rest got a smile.` },
    { q: "Which Norwegian city has the most bad hygiene results?", a: `Among postal towns with at least 150 ordinary inspections since 2022, Oslo has the highest share of straight or sad mouths, ${pctEn(22.5)}. Ålesund has the lowest, ${pctEn(2.9)}.` },
    { q: "What is the most common reason for a bad smiley?", a: `A breach under premises and equipment was part of ${pctEn(78.4)} of bad results since 2022.` },
    { q: "What does the smiley face on a Norwegian restaurant mean?", a: "It is the result of the latest hygiene inspection by Mattilsynet. A smile means no breaches or minor ones, a straight mouth means breaches that need follow-up, and a sad mouth means serious breaches. Restaurants must display it." },
  ],
};

export const dataReports = [NB, EN];
export const DATA_CSV_PATH = "/data/smilefjes-2016-2026-totals.csv";

export function dataReportPath(report) {
  return report.lang === "en" ? `/data/${report.slug}` : `/${report.lang}/data/${report.slug}`;
}

export const DATA_ROUTES = dataReports.map(dataReportPath);

export function dataReportBy(lang, slug) {
  return dataReports.find((report) => report.lang === lang && report.slug === slug) ?? null;
}

/** The totals as CSV, for journalists and anyone checking our work. */
export function smilefjesCsv() {
  const rows = [
    "table,key,ordinary_inspections,pct_bad,extra",
    ...S.byYear.map(([year, n, bad, sad]) => `by_year,${year},${n},${bad},pct_sad_mouth=${sad}`),
    ...S.byTown.map(([town, n, bad]) => `by_town_since_2022,${town},${n},${bad},`),
    ...S.osloByYear.map(([year, n, oslo, rest]) => `oslo_vs_rest,${year},${n},${oslo},rest_pct_bad=${rest}`),
    ...S.causes.map(([area, share]) => `causes_since_2022,${area},,${share},share_of_bad_results`),
    `repeat,after_bad,${S.afterBad.pairs},${S.afterBad.badAgain},next_ordinary_bad_again`,
    `repeat,after_smile,${S.afterSmile.pairs},${S.afterSmile.bad},next_ordinary_bad`,
    `follow_up,smile,${S.followUps},${S.followUpSmile},pct_follow_ups_with_smile`,
  ];
  return `# Source: Mattilsynet smilefjes open data (CC BY 4.0), downloaded ${SMILEFJES_DOWNLOADED}. Totals by ZAVQERA: https://zavqera.com/nb/data/smilefjes-statistikk\n${rows.join("\n")}\n`;
}
