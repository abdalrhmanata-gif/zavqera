import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CITIES, INSPECTION_PATH, INSPECTION_SOURCES, INSPECTION_WORDS as W, MAX_FOUND, NYC_FIXES, NYC_MOST_CITED, chicagoItems, chicagoOrder, cureBy, fixList, foundPlaces, lastInspection, openCures, readMark, resultMark, searchName, shortDay } from "../lib/failed-inspection.mjs";
import { LIST_TITLE_MAX, LIST_VIAS } from "../lib/live-list.mjs";
import { normaliseRoute } from "../lib/metrics-routes.mjs";
import { PASTE_MAX_STEPS, PASTE_STEP_MAX_LENGTH, parseTypedList, sanitisePlan } from "../lib/pasted-plan.mjs";

const nyc = (codes, more = {}) => codes.map((code) => ({ camis: "50000000", dba: "EXAMPLE DINER", building: "1", street: "MAIN STREET", boro: "Queens", zipcode: "11111", inspection_date: "2026-12-29T00:00:00.000", inspection_type: "Cycle Inspection / Initial Inspection", action: "Violations were cited in the following area(s).", score: "29", violation_code: code, violation_description: `The city's words for ${code}`, critical_flag: /^0[2-6]/.test(code) ? "Critical" : "Not Critical", ...more }));

test("what somebody types cannot change the question to the city", () => {
  assert.equal(searchName(" Joe’s   pizza "), "JOE'S PIZZA");
  assert.equal(searchName("100%_"), "100");
  assert.equal(searchName("%"), "", "a wildcard alone would ask for every restaurant");
  assert.equal(searchName("a"), "");
  const where = new URL(CITIES.nyc.find("x' OR '1'='1")).searchParams.get("$where");
  assert.equal(where, "upper(dba) like '%X'' OR ''1''=''1%' AND inspection_date > '2020-01-01'");
  for (const city of Object.keys(CITIES)) {
    assert.match(new URL(CITIES[city].look("12' OR 1=1")).searchParams.get("$where"), /=''/, "an id is digits or nothing");
    assert.match(new URL(CITIES[city].find("diner")).hostname, /^data\.cityof(newyork\.us|chicago\.org)$/);
  }
});

test("places come newest first, and say when there are more", () => {
  const rows = Array.from({ length: MAX_FOUND + 1 }, (_, i) => ({ camis: String(50000000 + i), dba: "EXAMPLE DINER", building: "1", street: "EAST  9 STREET", boro: "Manhattan", zipcode: "10003", last: "2026-12-01T00:00:00.000" }));
  const found = foundPlaces("nyc", rows);
  assert.equal(found.places.length, MAX_FOUND);
  assert.equal(found.more, true);
  assert.equal(found.places[0].address, "1 East 9 Street, Manhattan 10003");
  assert.deepEqual(foundPlaces("nyc", [{ dba: "no id" }]), { places: [], more: false });
});

test("New York: the last visit only, critical first, every code with a fix in both languages", () => {
  const old = nyc(["10E"], { inspection_date: "2026-01-02T00:00:00.000", score: "5" });
  const result = lastInspection("nyc", [...nyc(["10F", "02B", "10F"]), ...old]);
  assert.deepEqual(result.items.map((item) => item.code), ["02B", "10F"]);
  assert.equal(result.score, 29);
  assert.equal(result.level, "C");
  assert.equal(lastInspection("nyc", nyc(["10F"], { score: "13" })).level, "A");
  assert.equal(lastInspection("nyc", nyc(["10F"], { score: "14" })).level, "B");
  const unknown = lastInspection("nyc", nyc(["99Z"])).items[0];
  assert.equal(unknown.fix.en, "The city's words for 99Z", "an unknown code keeps the city's words");
  for (const [code, [en, es]] of Object.entries(NYC_FIXES)) {
    assert.ok(en.length <= 118 && es.length <= 118, `${code} leaves room for a name`);
    assert.notEqual(en, es);
  }
  for (const [code] of NYC_MOST_CITED.rows) assert.ok(NYC_FIXES[code], code);
  assert.equal(lastInspection("nyc", []), null);
});

test("the last day for proof is seven days after the inspection, and a passed one is not shown", () => {
  assert.equal(cureBy("10F", "2026-12-29"), "2027-01-05");
  assert.equal(cureBy("15-37", "2026-12-29"), "2027-01-28");
  assert.equal(cureBy("02B", "2026-12-29"), null, "temperatures can't be cured");
  const result = lastInspection("nyc", nyc(["10F", "02B"]));
  assert.equal(openCures(result, "2027-01-05").length, 1);
  assert.equal(openCures(result, "2027-01-06").length, 0);
  assert.ok(!fixList(result, { today: "2027-01-06" }).steps.some((step) => step.includes("@")));
  assert.match(fixList(result, { today: "2027-01-01" }).steps.join("\n"), /By Jan 5: email proof for 10F .*first time/);
});

test("Chicago: the inspector's instruction, without the paragraph numbers", () => {
  const text = "48. WAREWASHING FACILITIES: INSTALLED, MAINTAINED & USED; TEST STRIPS - Comments: NOTED NO TEST KIT ON SITE. INSTRUCTED TO PROVIDE A TEST KIT ON SITE. PRIORITY FOUNDATION VIOLATION #7-38-005. CITATION ISSUED. | 38. INSECTS, RODENTS, & ANIMALS NOT PRESENT - Comments: OBSERVED A 1/2 INCH GAP | UNDER THE DOOR. MUST MAKE DOORS RODENT PROOF. | 22. PROPER COLD HOLDING TEMPERATURES - Comments: OBSERVED CHICKEN AT 52F. MANAGEMENT INSTRUCTED TO KEEP TCS FOODS AT 41F OR BELOW.";
  const items = chicagoItems(text);
  assert.deepEqual(items.map((item) => item.fix.en), ["Dishwashing and test strips: Provide a test kit on site", "Pests: Make doors rodent proof", "Cold holding: Keep TCS foods at 41 °F or below"]);
  assert.deepEqual(items.map((item) => item.critical), [true, false, false]);
  assert.equal(chicagoOrder("FLOORS DIRTY IN REAR."), "Floors dirty in rear");
  // An order that names nothing takes along what the inspector saw; nothing is said twice, no code numbers.
  assert.equal(chicagoOrder("6-501.13: OBSERVED FOOD DEBRIS UNDER THE COOKING LINE. INSTRUCTED TO CLEAN AND MAINTAIN. INSTRUCTED TO CLEAN AND MAINTAIN."), "Clean and maintain. Observed food debris under the cooking line");
  assert.equal(chicagoOrder("NO ALLERGEN TRAINING CERTIFICATE, INSTRUCTED TO OBTAIN."), "Obtain. No allergen training certificate");
  assert.deepEqual(chicagoItems(undefined), []);
  const visits = [{ results: "No Entry", inspection_date: "2026-12-30T00:00:00.000" }, { license_: "12", dba_name: "EXAMPLE GRILL", address: "1 W MAIN ST ", zip: "60601", results: "Fail", inspection_date: "2026-12-11T00:00:00.000", violations: text }];
  const result = lastInspection("chicago", visits);
  assert.equal(result.date, "2026-12-11", "a visit without a result is skipped");
  assert.equal(result.result, "Fail");
  assert.equal(lastInspection("chicago", [visits[0]]), null);
});

test("every list fits a live list and survives the way in unchanged", () => {
  const codes = Object.keys(NYC_FIXES);
  const result = { ...lastInspection("nyc", nyc(codes)), place: { id: "1", name: "A".repeat(100), address: "", last: "2026-12-29" } };
  for (const lang of ["en", "es"]) {
    const list = fixList(result, { lang, today: "2027-01-01", who: Object.fromEntries(codes.map((_, i) => [i, "Maria de los Angeles Fernandez"])) });
    assert.ok(list.title.length <= LIST_TITLE_MAX, list.title);
    assert.equal(list.steps.length, PASTE_MAX_STEPS);
    for (const step of list.steps) assert.ok(step.length <= PASTE_STEP_MAX_LENGTH, step);
  }
  for (let start = 0; start < codes.length; start += 20) {
    for (const lang of ["en", "es"]) {
      const list = fixList(lastInspection("nyc", nyc(codes.slice(start, start + 20))), { lang, today: "2027-01-01", who: { 0: "Maria" } });
      const made = sanitisePlan({ title: list.title, steps: parseTypedList(list.steps.join("\n")).steps });
      assert.deepEqual(made, { title: list.title, steps: list.steps, dropped: 0 });
    }
  }
  assert.ok(LIST_VIAS.includes("inspection"));
});

test("a result can be sent as a link, and nothing but a city and digits is read from it", () => {
  assert.deepEqual(readMark(resultMark("nyc", "50000000")), { city: "nyc", id: "50000000" });
  for (const bad of ["", "#nyc-", "#paris-12", "#nyc-12;x", "#nyc-1234567890123", null]) assert.equal(readMark(bad), null);
  assert.equal(shortDay("2027-01-05", "es", true), "5 ene 2027");
  assert.equal(shortDay("2027-01-05", "en", true), "Jan 5, 2027");
});

test("the page promises nothing it can't keep and names no restaurant", () => {
  const page = readFileSync(new URL("../app/failed-health-inspection/page.tsx", import.meta.url), "utf8");
  const tool = readFileSync(new URL("../components/failed-inspection-tool.tsx", import.meta.url), "utf8");
  const words = JSON.stringify(W);
  assert.match(words, /not legal advice/);
  assert.match(words, /not connected with either city/);
  assert.match(words, /report the inspector gave you is what counts/);
  assert.doesNotMatch(words, /guarantee|always pass|the only|the first tool/i);
  assert.ok(W.metaTitle.length <= 65 && W.metaDescription.length <= 170, `${W.metaTitle.length} ${W.metaDescription.length}`);
  for (const source of Object.values(INSPECTION_SOURCES)) assert.match(source, /^https:\/\/(www\.nyc\.gov|data\.cityofnewyork\.us|data\.cityofchicago\.org)\//);
  for (const moment of ["", "/looked", "/made"]) assert.equal(normaliseRoute(`${INSPECTION_PATH}${moment}`), `${INSPECTION_PATH}${moment}`);
  assert.doesNotMatch(tool, /countMoment\([^)]*(name|place|id)\b/, "which restaurant is never counted");
  assert.match(page, /canonical: INSPECTION_PATH/);
});
