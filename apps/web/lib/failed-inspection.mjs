// "Failed a health inspection? Get your fix list." The pure part.
//
// A restaurant owner types the restaurant's name; the browser asks the city's
// open data, and the violations of the last inspection become a list: one
// violation, one fix, one person. The list itself is the live checklist.
//
// Rules, checked by test/failed-inspection.test.mjs:
// - no restaurant is named here or on the page; a name appears only when
//   somebody types one, and it goes from their browser to the city, not to us;
// - the fixes restate the city's own violation texts and its guide "What to
//   Expect When You're Inspected"; they are not legal advice;
// - every step fits a live list (140 characters, 25 steps).

export const INSPECTION_PATH = "/failed-health-inspection";
export const INSPECTION_CHECKED = "2027-01-01";
export const WHO_MAX = 20;
export const MAX_FOUND = 15;
const STEP_MAX = 140;
const STEPS_MAX = 25;
const TITLE_MAX = 90;

export const INSPECTION_SOURCES = {
  nycData: "https://data.cityofnewyork.us/Health/DOHMH-New-York-City-Restaurant-Inspection-Results/43nn-pn8j",
  nycGuide: "https://www.nyc.gov/assets/doh/downloads/pdf/rii/blue-book.pdf",
  nycCure: "https://www.nyc.gov/assets/doh/downloads/pdf/rii/faq-cure-violations-restaurants.pdf",
  nycOath: "https://www.nyc.gov/assets/oath/downloads/pdf/small-business-dohmh-en-ada.pdf",
  chicagoData: "https://data.cityofchicago.org/Health-Human-Services/Food-Inspections/4ijn-s7e5",
};
export const CURE_EMAIL = "infobfscs@health.nyc.gov";

// Codes with at least one violation that can be "cured": proof within seven
// days of the inspection (30 for 15-37), first time only, no fine. Read in the
// Health Department's question-and-answer sheet on 1 January 2027. It does not
// cover every violation under a code, so the page says "may".
const CURE_DAYS = { "03E": 7, "04F": 7, "05A": 7, "08B": 7, "09C": 7, "10B": 7, "10C": 7, "10F": 7, "15-37": 30, "16-02": 7, "16-11": 7, "20-04": 7, "20-08": 7 };

/** New York's violation codes: what to do, in English and Spanish. */
export const NYC_FIXES = {
  "02A": ["Cook to the required inside temperature: poultry 165 °F, ground meat 158 °F, pork 150 °F. Check with a probe", "Cocinar hasta la temperatura interior exigida: aves 165 °F, carne molida 158 °F, cerdo 150 °F. Medir con termómetro"],
  "02B": ["Hold hot food at 140 °F or above. Check with a probe thermometer and write it down", "Mantener la comida caliente a 140 °F o más. Medir con termómetro y anotarlo"],
  "02C": ["Reheat cooked and cooled food to 165 °F within 2 hours before holding it hot", "Recalentar la comida cocida y enfriada a 165 °F en menos de 2 horas antes de mantenerla caliente"],
  "02D": ["Heat ready-made food from cans or packages to 140 °F within 2 hours", "Calentar la comida preparada de latas o paquetes a 140 °F en menos de 2 horas"],
  "02F": ["Add the notice about raw or undercooked food to the menu", "Poner en el menú el aviso de comida cruda o poco cocida"],
  "02G": ["Keep cold food at 41 °F or below, smoked fish at 38 °F. Adjust or repair the fridge", "Mantener la comida fría a 41 °F o menos, el pescado ahumado a 38 °F. Ajustar o reparar la nevera"],
  "02H": ["Cool cooked food from 140 to 70 °F within 2 hours, then to 41 °F within 4 more", "Enfriar la comida cocida de 140 a 70 °F en 2 horas y luego a 41 °F en 4 horas más"],
  "02I": ["Cool food made with room-temperature ingredients to 41 °F within 4 hours", "Enfriar a 41 °F en 4 horas la comida hecha con ingredientes a temperatura ambiente"],
  "03A": ["Buy food from approved sources only, throw out home-canned or unknown food, keep the invoices", "Comprar solo a proveedores aprobados, tirar conservas caseras o de origen desconocido, guardar las facturas"],
  "03B": ["Buy shellfish from approved sources and keep the tags for 90 days", "Comprar mariscos a proveedores aprobados y guardar las etiquetas 90 días"],
  "03C": ["Throw out cracked or dirty eggs. Use pasteurized liquid eggs", "Tirar los huevos rotos o sucios. Usar huevo líquido pasteurizado"],
  "03E": ["Use water and ice from an approved supply only. Have a plumber remove any cross-connection", "Usar solo agua y hielo de una fuente aprobada. Un plomero debe quitar cualquier conexión cruzada"],
  "03F": ["Stop serving unpasteurized milk products and throw out what is left", "No servir productos de leche sin pasteurizar y tirar lo que quede"],
  "03G": ["Wash raw fruit and vegetables before cutting or serving them", "Lavar frutas y verduras crudas antes de cortarlas o servirlas"],
  "03I": ["Label juice packed here in full, with the warning statement", "Etiquetar completo el jugo envasado aquí, con la advertencia"],
  "04A": ["Have a supervisor with a Food Protection Certificate on duty at all opening hours", "Tener siempre en turno un supervisor con el Certificado de Protección de Alimentos"],
  "04B": ["Keep workers who are ill or have an infected wound away from food", "Mantener lejos de la comida a quien esté enfermo o tenga una herida infectada"],
  "04C": ["Use gloves, tongs or deli paper for ready-to-eat food, never bare hands", "Usar guantes, pinzas o papel para la comida lista para comer, nunca las manos"],
  "04D": ["Wash hands after the toilet, raw food, eating, smoking or coughing. Change gloves", "Lavarse las manos después del baño, comida cruda, comer, fumar o toser. Cambiar los guantes"],
  "04E": ["Store chemicals away from food and below it, in labeled containers", "Guardar los químicos lejos y debajo de la comida, en envases con etiqueta"],
  "04F": ["Stop the sewage or waste water leak, then clean and sanitize the area", "Detener la fuga de aguas residuales y luego limpiar y desinfectar el área"],
  "04H": ["Throw out contaminated food. Keep raw food below and away from ready-to-eat food", "Tirar la comida contaminada. Guardar lo crudo debajo y lejos de lo listo para comer"],
  "04I": ["Throw away food that was served. Never serve it again", "Tirar la comida que ya se sirvió. No volver a servirla"],
  "04J": ["Get a metal-stem probe thermometer, calibrate it and keep it at the prep line", "Tener un termómetro de varilla metálica, calibrarlo y dejarlo en la línea de preparación"],
  "04K": ["Rats: clear droppings, seal holes and door gaps, book a licensed pest professional", "Ratas: limpiar excrementos, sellar huecos y puertas, llamar a un fumigador con licencia"],
  "04L": ["Mice: clear droppings, seal holes and door gaps, book a licensed pest professional", "Ratones: limpiar excrementos, sellar huecos y puertas, llamar a un fumigador con licencia"],
  "04M": ["Roaches: clean grease and food scraps, seal cracks, book a licensed pest professional", "Cucarachas: limpiar grasa y restos, sellar grietas, llamar a un fumigador con licencia"],
  "04N": ["Flies: clean drains and spills, cover food and garbage, keep doors closed or screened", "Moscas: limpiar desagües y derrames, tapar comida y basura, puertas cerradas o con malla"],
  "04O": ["Keep live animals out. Service animals and fish in a tank are allowed", "No dejar entrar animales vivos. Se permiten animales de servicio y peces en pecera"],
  "04P": ["Take out food with a prohibited substance and check the supplier", "Retirar la comida con una sustancia prohibida y revisar al proveedor"],
  "05A": ["Have a licensed plumber repair the sewage system", "Un plomero con licencia debe reparar el sistema de aguas residuales"],
  "05B": ["Turn off the appliance, air the room and have the source of the gas repaired at once", "Apagar el aparato, ventilar y reparar de inmediato la fuente del gas"],
  "05C": ["Replace containers or equipment made of unsuitable material. Set up a sink for washing food", "Cambiar envases o equipos de material no apto. Tener un fregadero para lavar alimentos"],
  "05D": ["Clear the hand sink. Check hot and cold water, soap and paper towels", "Despejar el lavamanos. Revisar agua caliente y fría, jabón y toallas de papel"],
  "05E": ["Provide a toilet that is not reached through the kitchen or a storage area", "Tener un baño al que no se llegue por la cocina o el almacén"],
  "05F": ["Get enough cold and hot holding equipment for the food you keep", "Tener suficiente equipo frío y caliente para la comida que se guarda"],
  "05H": ["Write the procedure for refillable containers and have it approved", "Escribir el procedimiento para envases rellenables y pedir su aprobación"],
  "06A": ["Clean uniform, hair covered, no jewelry on hands or arms, short clean nails without polish", "Uniforme limpio, cabello cubierto, sin joyas en manos o brazos, uñas cortas, limpias y sin esmalte"],
  "06B": ["No smoking, eating or open drinks where food is prepared, stored or dishes are washed", "No fumar, comer ni tener bebidas abiertas donde se prepara o guarda comida o se lavan platos"],
  "06C": ["Cover food and supplies, store them off the floor, keep raw away from ready-to-eat", "Tapar comida y suministros, guardarlos lejos del piso, separar lo crudo de lo listo para comer"],
  "06D": ["Wash, rinse and sanitize boards, knives, slicers and counters after each use", "Lavar, enjuagar y desinfectar tablas, cuchillos, rebanadoras y mesas después de cada uso"],
  "06E": ["Store clean utensils where they stay clean. Keep serving utensils the right way between uses", "Guardar los utensilios limpios donde no se ensucien. Guardar bien los de servir entre usos"],
  "06F": ["Keep wiping cloths in sanitizer between uses. Check its strength with test strips", "Dejar los paños en desinfectante entre usos. Medir la concentración con tiras"],
  "06G": ["Get the HACCP plan approved and keep it on site", "Conseguir la aprobación del plan HACCP y tenerlo en el local"],
  "06H": ["Keep the HACCP records and logs up to date and on site", "Mantener al día los registros HACCP y tenerlos en el local"],
  "07A": ["Let the inspector work. Have the person in charge go along", "Dejar trabajar al inspector. El encargado lo acompaña"],
  "08A": ["Seal cracks, holes and door gaps. Remove clutter, standing water and food scraps", "Sellar grietas, huecos y puertas. Quitar objetos sin uso, agua estancada y restos de comida"],
  "08B": ["Use garbage cans with tight lids. Clean the cans and the garbage area", "Usar botes de basura con tapa ajustada. Limpiar los botes y el área de basura"],
  "08C": ["Remove open bait and unlabeled pesticide. Only a licensed professional may apply it", "Quitar cebos abiertos y pesticidas sin etiqueta. Solo los aplica un profesional con licencia"],
  "09A": ["Take damaged cans off the shelf and label them DO NOT USE", "Apartar las latas dañadas y marcarlas DO NOT USE"],
  "09B": ["Thaw in the fridge, under cold running water or as part of cooking, not on the counter", "Descongelar en la nevera, bajo agua fría corriente o al cocinar, no sobre la mesa"],
  "09C": ["Repair or replace worn surfaces that touch food, such as grooved cutting boards", "Reparar o cambiar superficies gastadas que tocan comida, como tablas con ranuras"],
  "09D": ["Move food work out of any room used for living or sleeping", "No trabajar con comida en un cuarto donde se vive o se duerme"],
  "09E": ["Post a \"Wash hands\" sign at every hand sink", "Poner un letrero de \"Lávese las manos\" en cada lavamanos"],
  "10A": ["Stock the toilets with paper and a bin. Fix the self-closing door", "Poner papel y un bote en los baños. Reparar la puerta que se cierra sola"],
  "10B": ["Have a plumber fix drains and backflow devices. No condensation dripping into a bucket", "Un plomero repara desagües y válvulas antirretorno. Sin goteo de agua en una cubeta"],
  "10C": ["Fix the lighting and put shatterproof covers on bulbs near food", "Arreglar la iluminación y poner protección a los focos cerca de la comida"],
  "10D": ["Clean or repair the hood and ventilation so that grease, heat and smoke go out", "Limpiar o reparar la campana y la ventilación para que salgan grasa, calor y humo"],
  "10E": ["Put an accurate thermometer in every fridge and hot-holding unit", "Poner un termómetro exacto en cada nevera y equipo caliente"],
  "10F": ["Clean and repair floors, walls, ceilings and equipment, also behind and underneath", "Limpiar y reparar pisos, paredes, techos y equipos, también detrás y debajo"],
  "10G": ["Fix dishwashing: the right temperature or sanitizer strength, checked with test strips", "Corregir el lavado de platos: temperatura o desinfectante correctos, medidos con tiras"],
  "10H": ["Use single-service items once and keep them covered. Straws wrapped or from a dispenser", "Usar los desechables una sola vez y tapados. Popotes envueltos o en dispensador"],
  "28-05": ["Take out spoiled or wrongly labeled food and check the labels", "Retirar comida en mal estado o mal etiquetada y revisar las etiquetas"],
  "28-06": ["Sign a contract with a licensed pest professional and keep the visit records on site", "Firmar contrato con un fumigador con licencia y guardar los registros en el local"],
  "28-07": ["Stop cooking outdoors or on the sidewalk unless it is approved", "No cocinar afuera ni en la acera sin aprobación"],
};

// Chicago numbers its checklist 1 to 63 and words each line as the good state
// ("insects, rodents, & animals not present"). On a list of things to repair
// that reads backwards, so the lines cited most have a plain name here.
const CHICAGO_NAMES = {
  1: "Person in charge", 2: "City sanitation certificate", 3: "Employee health policy", 5: "Vomit and diarrhea clean-up kit",
  6: "Eating and drinking", 8: "Hand washing", 10: "Hand sinks", 14: "Shellfish tags and fish records", 15: "Food kept apart and covered", 16: "Surfaces that touch food",
  21: "Hot holding", 22: "Cold holding", 23: "Date labels", 25: "Notice for raw food", 27: "Food additives", 28: "Chemicals", 29: "Special processes (HACCP)",
  32: "Permit for a special process", 33: "Cooling food", 35: "Thawing food", 36: "Thermometers", 37: "Food labels", 38: "Pests",
  39: "Food kept clean in storage", 40: "Clothing and hair", 41: "Wiping cloths", 43: "Utensils in use", 44: "Clean dishes and utensils", 45: "Single-use items", 47: "Worn surfaces", 48: "Dishwashing and test strips", 49: "Cleaning equipment and shelves",
  50: "Hot and cold water", 51: "Plumbing", 52: "Waste water", 53: "Toilets", 54: "Garbage", 55: "Floors, walls and ceilings", 56: "Ventilation and light", 57: "Food handler training",
  58: "Allergen training", 59: "Still open from last time", 60: "Still open from last time", 61: "Summary report on display", 62: "No smoking",
};

/** What the city's inspectors cited most in 2026, for the page itself. */
export const NYC_MOST_CITED = {
  from: "1 January 2026", to: "29 December 2026",
  rows: [["10F", 11409], ["08A", 6711], ["02G", 5459], ["06C", 5226], ["06D", 5125], ["10B", 4807], ["02B", 4278], ["04L", 3395], ["04N", 3122], ["10G", 1953]],
};

const clip = (text, max) => {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:.–—-]+$/u, "")}…`;
};
const squeeze = (value) => String(value ?? "").replace(/\s+/g, " ").trim();

/** A name as the city's search wants it: capitals, no wildcards, quotes doubled. */
export function searchName(value) {
  const name = squeeze(value).replace(/[’‘`´]/g, "'").replace(/[%_\\]/g, " ").replace(/\s+/g, " ").trim().toUpperCase().slice(0, 60);
  return name.replace(/[^\p{L}\p{N}]/gu, "").length < 2 ? "" : name;
}
const quote = (text) => `'${String(text).replace(/'/g, "''")}'`;
const query = (base, parts) => `${base}?${Object.entries(parts).map(([key, value]) => `$${key}=${encodeURIComponent(value)}`).join("&")}`;

const NYC_API = "https://data.cityofnewyork.us/resource/43nn-pn8j.json";
const CHICAGO_API = "https://data.cityofchicago.org/resource/4ijn-s7e5.json";
const digits = (value) => (/^\d{1,12}$/.test(String(value ?? "")) ? String(value) : "");
const titleCase = (text) => squeeze(text).toLowerCase().replace(/(^|[\s\-/(&.])(\p{L})/gu, (_, before, letter) => before + letter.toUpperCase());
const day = (value) => (/^\d{4}-\d\d-\d\d/.test(String(value ?? "")) ? String(value).slice(0, 10) : "");

export const CITIES = {
  nyc: {
    name: "New York City",
    find: (name) => query(NYC_API, { select: "camis,dba,building,street,boro,zipcode,max(inspection_date) as last", where: `upper(dba) like ${quote(`%${searchName(name)}%`)} AND inspection_date > '2020-01-01'`, group: "camis,dba,building,street,boro,zipcode", order: "last DESC", limit: MAX_FOUND + 1 }),
    place: (row) => ({ id: digits(row?.camis), name: squeeze(row?.dba), address: squeeze(`${titleCase(`${row?.building ?? ""} ${row?.street ?? ""}`)}, ${row?.boro ?? ""} ${row?.zipcode ?? ""}`), last: day(row?.last) }),
    look: (id) => query(NYC_API, { select: "camis,dba,building,street,boro,zipcode,inspection_date,inspection_type,action,score,grade,violation_code,violation_description,critical_flag", where: `camis=${quote(digits(id))} AND inspection_date > '2020-01-01'`, order: "inspection_date DESC", limit: 60 }),
  },
  chicago: {
    name: "Chicago",
    find: (name) => query(CHICAGO_API, { select: "license_,dba_name,address,zip,max(inspection_date) as last", where: `(upper(dba_name) like ${quote(`%${searchName(name)}%`)} OR upper(aka_name) like ${quote(`%${searchName(name)}%`)}) AND inspection_date > '2020-01-01' AND license_ > 0`, group: "license_,dba_name,address,zip", order: "last DESC", limit: MAX_FOUND + 1 }),
    place: (row) => ({ id: digits(row?.license_), name: squeeze(row?.dba_name), address: squeeze(`${titleCase(row?.address)}, Chicago ${row?.zip ?? ""}`), last: day(row?.last) }),
    look: (id) => query(CHICAGO_API, { select: "license_,dba_name,address,zip,inspection_id,inspection_date,inspection_type,results,violations", where: `license_=${quote(digits(id))}`, order: "inspection_date DESC,inspection_id DESC", limit: 12 }),
  },
};

/** The places the city found, newest inspection first; `more` when there were too many to show. */
export function foundPlaces(city, rows) {
  const places = (Array.isArray(rows) ? rows : []).map(CITIES[city].place).filter((place) => place.id && place.name);
  return { places: places.slice(0, MAX_FOUND), more: places.length > MAX_FOUND };
}

const addDays = (date, days) => new Date(Date.parse(`${date}T00:00:00Z`) + days * 86400000).toISOString().slice(0, 10);

/** The day by which proof has to arrive, or null when nothing under the code can be cured. */
export const cureBy = (code, inspected) => (CURE_DAYS[code] && inspected ? addDays(inspected, CURE_DAYS[code]) : null);

function nycInspection(rows) {
  const last = day(rows[0].inspection_date);
  const same = rows.filter((row) => day(row.inspection_date) === last);
  // One visit can be filed under two headings on the same day (the kitchen and
  // the posters); the one with points is the one that is graded.
  const scored = same.find((row) => /^\d+$/.test(String(row.score ?? "")));
  const score = scored ? Number(scored.score) : null;
  const seen = new Set();
  const items = same.filter((row) => row.violation_code && row.violation_description && !seen.has(row.violation_code) && seen.add(row.violation_code)).map((row) => {
    const fix = NYC_FIXES[row.violation_code];
    const said = squeeze(row.violation_description);
    return { code: row.violation_code, critical: row.critical_flag === "Critical", fix: { en: fix?.[0] ?? said, es: fix?.[1] ?? said }, said, cureBy: cureBy(row.violation_code, last) };
  }).sort((a, b) => Number(b.critical) - Number(a.critical));
  const repeat = /re-inspection/i.test(scored?.inspection_type ?? "");
  return { date: last, score, level: score === null ? null : score < 14 ? "A" : score < 28 ? "B" : "C", result: null, closed: /closed/i.test(same[0].action ?? "") && !/re-?opened/i.test(same[0].action ?? ""), repeat, items };
}

const INSPECTED = /^(fail|pass|pass w\/ conditions)$/i;
const ORDER = /\b(?:INSTRUCTED|ADVISED|TOLD)\b(?:\s+(?:THE\s+)?(?:PERSON IN CHARGE|PERSON-IN-CHARGE|PIC|MANAGEMENT|MANAGER|MGR|OPERATOR|OWNER|FACILITY|ESTABLISHMENT))?\s*(?:,|THAT|TO|THEY|IT)*\s+/i;

/** Capitals into a sentence, with the few words that stay capitals. */
export function calm(text) {
  const lower = squeeze(text).toLowerCase()
    .replace(/(\d)\s*°?\s*f\b/g, "$1 °F")
    .replace(/\b(tcs|haccp|pic|fda|cfpm|ph|ppm)\b/g, (word) => word.toUpperCase())
    .replace(/\bcity of chicago\b/g, "City of Chicago").replace(/\bchicago\b/g, "Chicago");
  return lower.replace(/(^|[.!?]\s+)(\p{L})/gu, (_, before, letter) => before + letter.toUpperCase());
}

/** Words that order something without naming it. */
const BARE = /\b(?:detail(?:ed)?|deep|clean(?:ed)?|saniti[sz]ed?|maintain(?:ed)?|install(?:ed)?|provided?|repair(?:ed)?|replaced?|correct(?:ed)?|remove|discard|store|properly|comply|with|requirements?|and|or|to|be|at|all|times?|the|same|increase|obtain|repaint|accurate|ones?|maintan|said|listed|mentioned|above|area|areas|items?|it|them|in|good|condition)\b|[^\p{L}\p{N}]/giu;

/** What the inspector told them to do, out of the comment; otherwise what was seen. */
export function chicagoOrder(comment) {
  const text = squeeze(comment)
    .replace(/#?\s*\b7-\d\d-\d{3}(?:\s*\([a-z0-9-]+\))*/gi, " ")
    .replace(/\b(?:NO )?CITATIONS?\b(?: #?\d+)?(?: WAS| WERE)? ISSUED\b[^.]*\.?/gi, " ")
    .replace(/\b(?:PRIORITY FOUNDATION|PRIORITY|CORE)(?: VIOLATION)?\b\s*[.:#]*/gi, " ")
    .replace(/(^|[.\s])\d{1,2}-\d{3}\.\d{1,3}[a-z]?(?:\([a-z0-9]+\))*\s*[:.,-]?\s*/gi, "$1")
    .replace(/\s+/g, " ").trim();
  const sentences = text.split(/(?<=[.;])\s+/).map((part) => part.replace(/^[\s.,;:#-]+|[\s.,;:#-]+$/g, "")).filter((part) => part.length > 3);
  const orders = sentences.filter((part) => ORDER.test(part)).map((part) => part.slice(part.search(ORDER)).replace(ORDER, ""));
  const musts = sentences.filter((part) => /\b(?:MUST|SHALL|NEEDS? TO|NEED(?:S|ED)?)\b/i.test(part) && !ORDER.test(part));
  // "MUST REPAIR THE GASKET" is an order already; on a list it is "Repair the gasket".
  const told = [...new Set([...orders, ...musts.map((part) => part.replace(/^(?:MUST|SHALL)\s+/i, ""))].map((part) => part.trim()).filter((part) => part.length > 3))];
  // "Clean and maintain" does not say what: then what the inspector saw goes with it.
  // It stands in a sentence of its own, or in front of the order in the same one.
  const seen = sentences.find((part) => !ORDER.test(part) && !musts.includes(part)) ?? sentences.filter((part) => ORDER.test(part)).map((part) => part.slice(0, part.search(ORDER)).replace(/\b(?:MANAGEMENT|MANAGER|PIC|PERSON IN CHARGE)\s*$/i, "").replace(/[\s,;:.-]+$/, "")).find((part) => part.length > 8);
  if (told.length && seen && !told.join(" ").replace(BARE, "").trim()) told.push(seen);
  return calm(told.join(". ") || sentences[0] || "");
}

export function chicagoItems(violations) {
  return String(violations ?? "").split(/\s\|\s(?=\d{1,2}\.\s)/).map((part) => {
    const match = /^\s*(\d{1,2})\.\s+(.+?)(?:\s+-\s+Comments:\s*([\s\S]*))?$/i.exec(part);
    if (!match) return null;
    const [, number, title, comment] = match;
    const name = CHICAGO_NAMES[Number(number)] ?? calm(title);
    const order = comment ? chicagoOrder(comment) : "";
    // As long as a step may be; the city's own words stand in full under it.
    const fix = clip(order ? `${name}: ${order}` : name, 140);
    return { code: number, critical: /PRIORITY/i.test(comment ?? ""), fix: { en: fix, es: fix }, said: comment ? calm(comment) : calm(title), cureBy: null };
  }).filter(Boolean);
}

function chicagoInspection(rows) {
  const row = rows.find((item) => INSPECTED.test(squeeze(item.results)));
  if (!row) return null;
  return { date: day(row.inspection_date), score: null, level: null, result: squeeze(row.results), closed: false, repeat: /re-inspection/i.test(row.inspection_type ?? ""), items: chicagoItems(row.violations).sort((a, b) => Number(b.critical) - Number(a.critical)) };
}

/** The last inspection of one place, or null when the city has none. */
export function lastInspection(city, rows) {
  if (!CITIES[city] || !Array.isArray(rows) || !rows.length) return null;
  const inspection = city === "nyc" ? nycInspection(rows) : chicagoInspection(rows);
  return inspection?.date ? { ...inspection, place: { ...CITIES[city].place(rows[0]), last: inspection.date } } : null;
}

const MONTHS = { en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"] };
/** "Dec 28" in English, "28 dic" in Spanish; with the year when asked. */
export function shortDay(date, lang = "en", year = false) {
  const [y, m, d] = date.split("-").map(Number);
  const text = lang === "es" ? `${d} ${MONTHS.es[m - 1]}` : `${MONTHS.en[m - 1]} ${d}`;
  return year ? `${text}${lang === "es" ? "" : ","} ${y}` : text;
}

/** Codes whose proof can still arrive in time, soonest first. */
export const openCures = (inspection, today) => inspection.items.filter((item) => item.cureBy && item.cureBy >= today).sort((a, b) => a.cureBy.localeCompare(b.cureBy));

const EXTRA = {
  en: { cure: (codes, date) => `By ${date}: email proof for ${codes} to ${CURE_EMAIL} (only if it is the first time)`, photos: "Take a photo of every repair and keep the photos with the report", walk: "Walk the whole kitchen again with the report in hand" },
  es: { cure: (codes, date) => `Antes del ${date}: enviar la prueba de ${codes} a ${CURE_EMAIL} (solo si es la primera vez)`, photos: "Tomar una foto de cada arreglo y guardarla con el reporte", walk: "Revisar otra vez toda la cocina con el reporte en la mano" },
};

/** The list as the live checklist takes it: a title and steps, each with its person. */
export function fixList(inspection, { lang = "en", who = {}, today } = {}) {
  const words = EXTRA[lang];
  const extra = [];
  const cures = today ? openCures(inspection, today) : [];
  if (cures.length) extra.push(clip(words.cure([...new Set(cures.map((item) => item.code))].slice(0, 5).join(", "), shortDay(cures[0].cureBy, lang)), STEP_MAX));
  extra.push(words.photos, words.walk);
  const steps = inspection.items.slice(0, STEPS_MAX - extra.length).map((item, index) => {
    const person = squeeze(who[index]).slice(0, WHO_MAX);
    const end = person ? ` · ${person}` : "";
    return clip(item.fix[lang], STEP_MAX - end.length) + end;
  });
  const name = inspection.place.name;
  const end = lang === "es" ? `: lista de arreglos, inspección del ${shortDay(inspection.date, lang)}` : `: fix list, inspected ${shortDay(inspection.date, lang)}`;
  return { title: clip(name, TITLE_MAX - end.length) + end, steps: [...steps, ...extra] };
}

/** "#nyc-50012345": a result that can be sent to somebody. The part after # never reaches a server. */
export const resultMark = (city, id) => `#${city}-${id}`;
export function readMark(hash) {
  const match = /^#(nyc|chicago)-(\d{1,12})$/.exec(String(hash ?? ""));
  return match ? { city: match[1], id: match[2] } : null;
}

export const INSPECTION_WORDS = {
  metaTitle: "Failed a health inspection in NYC or Chicago? Your free fix list",
  metaDescription: "Type your restaurant's name. See every violation from the last inspection as a to-do list, give each one to a person and send the kitchen one link. Free, no account.",
  title: "Failed your health inspection? Here is your fix list.",
  lead: "Type your restaurant's name. Every violation from the last inspection becomes one thing to fix, with one person who does it.",
  small: "New York City and Chicago. Free, no account.",
  city: "City",
  name: "Name of the restaurant",
  nameExample: "As it is on the permit",
  find: "Find my inspection",
  finding: "Asking the city…",
  pick: "Which one is yours?",
  more: "There are more with this name. Write more of it to narrow it down.",
  none: "The city has no restaurant with this name. Try one word of it, or the name on the permit.",
  short: "Write at least two letters of the name.",
  broken: "The city's open data is not answering right now. Try again in a minute.",
  noInspection: "The city shows no finished inspection for this place yet. A new result usually takes a few days.",
  again: "Look up another restaurant",
  inspected: "Inspected",
  points: "points",
  nothing: "No violations are on record for this inspection. Nothing to fix.",
  critical: "Critical",
  priority: "Priority",
  who: "Who fixes it?",
  said: "The city's words",
  lang: "Language of the list",
  make: "Get the link for the kitchen",
  working: "Making the list…",
  makeHint: "Everyone with the link can tick, no app and no account. You see who did what.",
  cureTitle: "A fine you may not have to pay",
  cureText: "Proof of the repair, emailed to {mail} by {date}, can cancel the fine for some violations under {codes}. Only for a first-time violation, and you admit it by sending the proof.",
  careful: "This is the city's public record, and it can be a few days behind. The report the inspector gave you is what counts.",
  privacy: "Your browser asks the city directly. ZAVQERA sees the name only when you make a list. Everyone with the link can read that list.",
  mostTitle: "What New York inspectors cited most in 2026, and the fix",
  mostText: "Violations written at graded inspections and re-inspections from {from} to {to}, counted from the city's open data.",
  mostColumns: ["Code", "Times cited", "What to do"],
  questionsTitle: "Questions",
  questions: [
    ["Can I avoid the fine in New York?", "For some violations, yes. If it is the first time, the Health Department accepts proof that you repaired it within 7 calendar days of the inspection, and then there is no fine. It covers, among others, some violations under codes 10F, 10B, 10C, 08B and 09C. You admit the violation, and your score and grade stay the same. The list on this page shows the last day for each of these codes."],
    ["What happens after 14 points or more in New York?", "You are inspected again. 0 to 13 points is an A, 14 to 27 a B, 28 or more a C. If you get fewer than 14 points at the re-inspection, the penalties from that re-inspection are waived."],
    ["How soon does my inspection show up here?", "Usually within a few days. On 1 January 2027, New York's data went up to 29 December and Chicago's to 31 December."],
    ["Where do the fixes come from?", "For Chicago, from what the inspector wrote about your kitchen. For New York, from the city's violation texts and its guide for restaurant owners. They are short reminders, not legal advice."],
    ["I do pest control or cleaning for restaurants. Can I use it for a client?", "Yes. Look up the client, put your own name on the lines you do, and send the kitchen the link. It is free for you too."],
    ["Is this an official page?", "No. ZAVQERA makes checklists and is not connected with either city. The data comes from NYC Open Data and the Chicago Data Portal."],
  ],
  sourcesTitle: "Sources",
  sources: [
    ["NYC Open Data: restaurant inspection results", "nycData"], ["NYC Health: What to expect when you're inspected (PDF)", "nycGuide"], ["NYC Health: how to cure a violation (PDF)", "nycCure"], ["NYC OATH: information for restaurant owners (PDF)", "nycOath"], ["Chicago Data Portal: food inspections", "chicagoData"],
  ],
};
