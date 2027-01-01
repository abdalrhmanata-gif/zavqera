// What somebody pastes or drops → lists. Plain lines, a chat's bullets, a
// table copied from a spreadsheet, a CSV file, or the Excel file that
// Microsoft Planner makes ("Export plan to Excel"). Everything is read in the
// browser. Rules only: nothing is guessed that is not in the text.

import { SHARED_LIMITS, cleanName, cleanText, isDay } from "./shared-list.mjs";
import { splitRows } from "./sheet-import.mjs";

/** Heads of columns, in the languages the page is written in. */
const COLUMNS = {
  item: /^(task name|aufgabentitel|task title|task|title|item|name|subject|to ?do|what|oppgavenavn|oppgave|tittel|emne|vorgangsname|aufgabenname|aufgabe|titel|betreff|nom de la tâche|tâche|titre|objet|nombre de (la )?tarea|tarea|título|asunto|nome da tarefa|tarefa|nome attività|attività|titolo|oggetto|taaknaam|taak|onderwerp|nazwa zadania|zadanie|tytuł|temat|görev adı|görev|başlık|konu|aktivitetsnamn|uppgiftsnamn|uppgift|rubrik|ämne|opgavenavn|opgave|タスク名|タスク|件名|タイトル|اسم المهمة|المهمة|العنوان|الموضوع|البند)$/iu,
  group: /^(bucket[- ]name|bucket|list name|list|project|category|section|bøttenavn|samling|liste|listenavn|bucketname|listenname|projekt|kategorie|nom du compartiment|compartiment|catégorie|projet|nombre del depósito|depósito|lista|proyecto|categoría|nome do bucket|projeto|categoria|nome bucket|elenco|progetto|bucketnaam|lijst|project ?naam|categorie|nazwa zasobnika|zasobnik|kategoria|demet adı|demet|proje|kategori|bucketnamn|lista ?namn|バケット名|バケット|リスト|اسم المستودع|القائمة|القسم)$/iu,
  person: /^(assigned to|assignments|assignee|assignees|assigned|owner|responsible|who|person|tilordnet til|tilordnet|ansvarlig|hvem|zugewiesen an|zugewiesen|verantwortlich|wer|attribué à|affecté à|assigné à|responsable|qui|asignado a|asignada a|quién|atribuído a|atribuída a|responsável|quem|assegnato a|assegnata a|responsabile|chi|toegewezen aan|verantwoordelijke|wie|przypisano do|przypisane do|osoba|kto|atanan|atanan kişi|sorumlu|kim|tilldelad till|tilldelat|ansvarig|vem|tildelt til|tildelt|担当者|割り当て先|مسند إلى|معين إلى|المسؤول|من)$/iu,
  due: /^(due date|due|deadline|date|when|by|forfallsdato|frist|dato|når|fälligkeitsdatum|fällig am|fällig|termin|datum|date d['’]échéance|échéance|date limite|quand|fecha de vencimiento|vencimiento|fecha límite|fecha|cuándo|data de conclusão|data de vencimento|prazo|data|quando|data di scadenza|scadenza|einddatum|vervaldatum|deadline ?datum|wanneer|data ukończenia|termin wykonania|kiedy|son tarih|bitiş tarihi|tarih|ne zaman|förfallodatum|slutdatum|när|期限|期日|日付|تاريخ الاستحقاق|الاستحقاق|الموعد|التاريخ|متى)$/iu,
  state: /^(progress|status|state|completed|done|fremdrift|framdrift|fullført|ferdig|fortschritt|erledigt|abgeschlossen|progression|avancement|état|statut|terminé|progreso|estado|completado|completada|progresso|concluído|concluída|stato|completata|completato|voortgang|voltooid|postęp|stan|ukończone|ilerleme|durum|tamamlandı|förlopp|slutfört|klar|fremskridt|fuldført|進捗|進捗状況|状態|完了|التقدم|الحالة|مكتمل)$/iu,
  /** Planner in Teams names the finished ones; the older export only counts them ("2/5"). */
  checked: /^completed checklist items$/iu,
  checks: /^(checklist items|sjekklisteelementer|prüflistenelemente|checklistenelemente|éléments de la liste de contrôle|éléments de (la )?check-?list|elementos de la lista de comprobación|elementos da lista de verificação|elementi dell['’]elenco di controllo|controlelijstitems|elementy listy kontrolnej|denetim listesi öğeleri|checklisteobjekt|tjeklisteelementer|チェックリスト アイテム|عناصر قائمة الاختيار)$/iu,
};
const FINISHED = /^(completed?|done|yes|true|x|✓|100 ?%|fullført|ferdig|ja|abgeschlossen|erledigt|terminée?|oui|completad[oa]|sí|concluíd[oa]|sim|completat[oa]|sì|voltooid|gereed|ukończone|zakończone|tak|tamamlandı|evet|slutförd|slutfört|klar|fuldført|færdig|完了|完了済み|はい|مكتملة?|نعم)$/iu;
/** The number Planner gives a task: its export starts every row with one. */
const PLANNER_ID = /^[A-Za-z0-9_-]{28}$/;
/** What Planner in Teams writes for a bucket or a person on one of its sheets: a number that says nothing to a reader. */
const OPAQUE = /^(?:[A-Za-z0-9_-]{28}|[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$/i;
/** The columns of Planner's export, for a language whose heads are not known here. */
const PLANNER_ORDER = { item: 1, group: 2, state: 3, person: 5, due: 9 };

const pad = (number) => String(number).padStart(2, "0");
function dayFrom(year, month, date) {
  const day = `${year < 100 ? 2000 + year : year}-${pad(month)}-${pad(date)}`;
  return isDay(day) ? day : undefined;
}
/** Whether a column of dates like 3/4/2027 puts the month first: told by its own days over 12, else by the reader's habit. */
export function monthFirst(cells, habit) {
  for (const cell of cells) {
    const parts = /^(\d{1,2})[/.-](\d{1,2})[/.-]\d{2,4}/.exec(cell);
    if (parts && Number(parts[1]) > 12) return false;
    if (parts && Number(parts[2]) > 12) return true;
  }
  return habit;
}
/** A date in a cell → 2027-01-05, or undefined. */
export function dayInCell(cell, monthBefore) {
  const text = String(cell ?? "").trim();
  // Excel keeps a date as the number of days since the end of 1899.
  if (/^\d{5}(\.\d+)?$/.test(text)) return dayInCell(new Date(Date.UTC(1899, 11, 30) + Math.floor(Number(text)) * 86_400_000).toISOString(), false);
  const iso = /^(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})/.exec(text);
  if (iso) return dayFrom(Number(iso[1]), Number(iso[2]), Number(iso[3]));
  const parts = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})(?!\d)/.exec(text);
  if (!parts) return undefined;
  // "24.12.2026" is written with the day first everywhere.
  const month = monthBefore && !text.includes(".") ? 1 : 2;
  return dayFrom(Number(parts[3]), Number(parts[month]), Number(parts[3 - month]));
}

const MARK = /^(?:[-*+•◦▪‣·●○□■☐⬜➤–—]\s+|\[\s?\]\s*|☐\s*|⬜\s*|○\s*)/u;
const TICKED = /^(?:\[[xX✓✔]\]\s*|[✓✔☑✅]\uFE0F?\s*)/u;
/** One line → its text, and whether it was ticked where it came from. */
function readLine(line) {
  let text = line.trim();
  let done = false;
  for (let turn = 0; turn < 3; turn += 1) {
    if (TICKED.test(text)) { text = text.replace(TICKED, ""); done = true; }
    else if (MARK.test(text)) text = text.replace(MARK, "");
    else break;
  }
  return { text: cleanText(text.replace(/\*\*(.+?)\*\*/g, "$1"), SHARED_LIMITS.text), done };
}

/** "Dairy:" or "## Dairy" → "Dairy". */
export function headIn(line) {
  const text = line.trim();
  const hashes = /^#{1,6}\s+(.+?)\s*#*$/.exec(text);
  if (hashes) return cleanText(hashes[1].replace(/:$/, ""), SHARED_LIMITS.title);
  if (MARK.test(text) || TICKED.test(text) || !/[:：]$/.test(text) || [...text].length > 60) return null;
  return cleanText(text.replace(/\*\*/g, "").slice(0, -1), SHARED_LIMITS.title) || null;
}

/** Plain lines → sections. A numbered list loses its numbers; "2 eggs" and "1.5 l milk" keep theirs. */
export function readLines(value) {
  const lines = String(value ?? "").replace(/\r\n?/g, "\n").split("\n").filter((line) => line.trim());
  const number = /^\s*(\d{1,3})[.)]\s+/;
  const numbers = lines.map((line) => number.exec(line)?.[1]).filter(Boolean).map(Number);
  const numbered = numbers.length > 1 && numbers.slice(0, 2).join() === "1,2";
  const sections = [];
  for (const raw of lines) {
    const line = numbered ? raw.replace(number, "") : raw;
    const name = headIn(line);
    if (name) { sections.push({ name, items: [] }); continue; }
    const { text, done } = readLine(line);
    if (!text) continue;
    if (!sections.length) sections.push({ name: "", items: [] });
    sections.at(-1).items.push(done ? { text, done } : { text });
  }
  return sections;
}

/** Rows with a head we know → sections and what they were called, or null when it is no table. */
export function readTable(rows, monthHabit = false) {
  let start = -1;
  let columns = {};
  // Planner once wrote the plan's name and number above the table.
  for (let at = 0; at < Math.min(rows.length, 12) && start < 0; at += 1) {
    const found = {};
    rows[at].forEach((cell, index) => {
      const name = String(cell).replace(/[:*]/g, "").trim();
      const key = Object.keys(COLUMNS).find((one) => found[one] === undefined && COLUMNS[one].test(name));
      if (key) found[key] = index;
    });
    if (found.item !== undefined && rows[at].filter(Boolean).length > 1) { start = at; columns = found; }
  }
  if (start < 0) {
    const first = rows.findIndex((row) => PLANNER_ID.test(row[0] ?? "") && row.length > 9);
    if (first < 1) return null;
    start = first - 1;
    columns = PLANNER_ORDER;
  }
  const cell = (row, key) => (columns[key] === undefined ? "" : String(row[columns[key]] ?? "").trim());
  const body = rows.slice(start + 1).filter((row) => cell(row, "item"));
  const planner = body.some((row) => PLANNER_ID.test(row[0] ?? ""));
  const months = monthFirst(body.map((row) => cell(row, "due")), monthHabit || planner);
  const sections = new Map();
  for (const row of body) {
    const name = cleanText(cell(row, "group"), SHARED_LIMITS.title);
    const item = { text: cleanText(cell(row, "item"), SHARED_LIMITS.text) };
    const person = cleanName(cell(row, "person").split(/\s*;\s*/).filter((one) => one && !OPAQUE.test(one)).join(", "));
    const due = dayInCell(cell(row, "due"), months);
    const parts = (key) => cell(row, key).split(/\s*;\s*/).map((text) => cleanText(text, SHARED_LIMITS.text)).filter((text) => text && !/^\d+(?:\s*\/\s*\d+)?$/.test(text));
    const checked = parts("checked");
    const checks = parts("checks").map((text) => (checked.includes(text) ? { text, done: true } : { text }));
    if (person) item.person = person;
    if (due) item.due = due;
    if (FINISHED.test(cell(row, "state"))) item.done = true;
    if (checks.length) item.checks = checks;
    if (!sections.has(name)) sections.set(name, { name, items: [] });
    sections.get(name).items.push(item);
  }
  return { sections: [...sections.values()], planner };
}

const PLAN_NAME = /^(plan name|plannavn|planname|nom du plan|nombre del plan|nome do plano|nome piano|naam van plan|nazwa planu|plan adı|plannamn|プラン名|اسم الخطة)$/iu;
/** The plan's name stands beside its label in the older export, and under it in the newer one. */
function titleIn(rows) {
  for (const [at, row] of rows.slice(0, 6).entries()) {
    const column = row.findIndex((cell) => PLAN_NAME.test(cell));
    if (column < 0) continue;
    return cleanText((column === 0 && row.filter(Boolean).length === 2 ? row[1] : rows[at + 1]?.[column]) ?? "", SHARED_LIMITS.title);
  }
  return "";
}
/** Numbers that another sheet gives a name ("Bucket ID", "Bucket Name"). */
const namesIn = (sheets) => new Map(sheets.flatMap((rows) => rows.filter((row) => OPAQUE.test(row[0] ?? "") && row[1] && row.filter(Boolean).length <= 4).map((row) => [row[0], row[1]])));

/**
 * Text or the sheets of a workbook → { title, sections, planner }, or null
 * when there is nothing in it. A single name above everything is the title.
 */
export function readImport(source, { monthFirst: habit = false } = {}) {
  const printed = typeof source === "string" ? fromPrint(source) : null;
  if (printed) {
    const read = readImport(printed.text, { monthFirst: habit });
    return read && { ...read, title: cleanText(printed.title, SHARED_LIMITS.title) || read.title };
  }
  const sheets = typeof source === "string" ? [splitRows(source)] : source;
  const opaque = (table) => table.sections.filter((section) => OPAQUE.test(section.name)).length;
  // Planner in Teams writes the tasks twice: once with numbers for buckets and people, once with their names.
  const [table] = sheets.map((rows) => rows.some((row) => row.length > 1) && readTable(rows, habit)).filter((one) => one && one.sections.length).sort((a, b) => opaque(a) - opaque(b));
  if (table) {
    const names = namesIn(sheets);
    for (const section of table.sections) if (OPAQUE.test(section.name)) section.name = cleanText(names.get(section.name) ?? "", SHARED_LIMITS.title);
    const title = sheets.map(titleIn).find(Boolean) ?? "";
    const one = table.sections.length === 1;
    return { title: title || (one ? table.sections[0].name : ""), sections: one ? [{ ...table.sections[0], name: "" }] : table.sections, planner: table.planner };
  }
  const text = typeof source === "string" ? source : (sheets[0] ?? []).map((row) => row.filter(Boolean).join(" ")).join("\n");
  const sections = readLines(text);
  if (!sections.some((section) => section.items.length)) return null;
  // The first of several names, with nothing under it, is the name of it all.
  if (sections.length > 1 && sections[0].name && !sections[0].items.length) return { title: sections[0].name, sections: sections.slice(1), planner: false };
  if (sections.length === 1) return { title: sections[0].name, sections: [{ name: "", items: sections[0].items }], planner: false };
  return { title: "", sections, planner: false };
}

/**
 * A To Do list printed to a PDF by a browser. Each sheet has a line of the
 * browser's own over it (the time and "Groceries - To Do") and one under it
 * (the address and 1/2). They are not items, and they tell the list's name.
 */
const PRINT_NAME = /^(?:(\d[\d./-]*,? ?\d{1,2}[:.]\d{2}(?: ?[AP]M)?)\s+)?(.{1,90}) - To Do$/i;
const PRINT_ADDRESS = /^https:\/\/to-do\.(?:live|office)\.com\/\S*(?:\s+\d+\/\d+)?$/;
const PRINT_REST = /^(?:\d[\d./-]*,? ?\d{1,2}[:.]\d{2}(?: ?[AP]M)?|\d{1,3}\/\d{1,3})$/i;
export function fromPrint(text) {
  const lines = text.split(/\r?\n/).map((line) => line.trim());
  if (!lines.some((line) => PRINT_ADDRESS.test(line))) return null;
  const title = lines.map((line) => PRINT_NAME.exec(line)?.[2]).find(Boolean) ?? "";
  const kept = lines.filter((line) => line && !PRINT_ADDRESS.test(line) && !PRINT_NAME.test(line) && !PRINT_REST.test(line));
  if (title && kept[0] === title) kept.shift();
  return { title, text: kept.join("\n") };
}

/** What somebody chose to bring: { apart, done, checks } → lists of at most 300 items, each with its name. */
export function listsFrom(found, title, { apart = false, done = true, checks = true } = {}) {
  const chosen = found.sections.map((section) => ({
    name: section.name,
    items: section.items.filter((item) => done || !item.done).flatMap(({ checks: inside = [], ...item }) => [
      item,
      ...(checks ? inside.filter((check) => done || !check.done).map((check) => ({ text: cleanText(`${item.text}: ${check.text}`, SHARED_LIMITS.text), ...(item.person ? { person: item.person } : {}), ...(item.done || check.done ? { done: true } : {}) })) : []),
    ]),
  })).filter((section) => section.items.length);
  const lists = apart
    ? chosen.map((section) => ({ title: section.name || title, items: section.items }))
    : [{ title, items: chosen.flatMap((section) => (section.name ? [{ text: section.name, head: true }] : []).concat(section.items)) }];
  return lists.flatMap((list) => {
    const parts = Math.max(1, Math.ceil(list.items.length / SHARED_LIMITS.items));
    return Array.from({ length: parts }, (_, part) => ({
      title: part ? cleanText(`${[...list.title].slice(0, SHARED_LIMITS.title - 4).join("")} ${part + 1}`, SHARED_LIMITS.title) : list.title,
      items: list.items.slice(part * SHARED_LIMITS.items, (part + 1) * SHARED_LIMITS.items),
    }));
  });
}

const unescapeXml = (text) => text.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(lt|gt|amp|quot|apos));/gi, (_, hex, decimal, name) => (name ? { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" }[name.toLowerCase()] : String.fromCodePoint(hex ? parseInt(hex, 16) : Number(decimal))));
const textsIn = (xml) => unescapeXml([...xml.replace(/<rPh\b[\s\S]*?<\/rPh>/g, "").matchAll(/<(?:\w+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?t>/g)].map((match) => match[1]).join(""));

/**
 * An .xlsx file → its sheets as rows of cells. The file is a zip of XML, and
 * the browser can unpack one by itself, so no library is loaded for it.
 */
export async function readWorkbook(buffer) {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let end = bytes.length - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end -= 1;
  if (end < 0) throw new Error("NOT_A_WORKBOOK");
  const files = new Map();
  let at = view.getUint32(end + 16, true);
  for (let count = view.getUint16(end + 10, true); count > 0; count -= 1) {
    const [nameSize, extraSize, noteSize] = [28, 30, 32].map((offset) => view.getUint16(at + offset, true));
    files.set(new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + nameSize)), { packed: view.getUint16(at + 10, true) === 8, size: view.getUint32(at + 20, true), start: view.getUint32(at + 42, true) });
    at += 46 + nameSize + extraSize + noteSize;
  }
  const open = async (name) => {
    const file = files.get(name);
    if (!file) return "";
    const from = file.start + 30 + view.getUint16(file.start + 26, true) + view.getUint16(file.start + 28, true);
    const stream = new Blob([bytes.subarray(from, from + file.size)]).stream();
    return new Response(file.packed ? stream.pipeThrough(new DecompressionStream("deflate-raw")) : stream).text();
  };
  const shared = [...(await open("xl/sharedStrings.xml")).matchAll(/<(?:\w+:)?si>([\s\S]*?)<\/(?:\w+:)?si>/g)].map((match) => textsIn(match[1]));
  const names = [...files.keys()].filter((name) => /^xl\/worksheets\/sheet\d+\.xml$/.test(name)).sort((a, b) => parseInt(a.slice(19), 10) - parseInt(b.slice(19), 10)).slice(0, 5);
  if (!names.length) throw new Error("NOT_A_WORKBOOK");
  return Promise.all(names.map(async (name) => {
    const rows = [];
    for (const [, inside] of (await open(name)).replace(/<(?:\w+:)?row\b[^>]*\/>/g, "").matchAll(/<(?:\w+:)?row\b[^>]*?>([\s\S]*?)<\/(?:\w+:)?row>/g)) {
      const cells = [];
      for (const [, marks, body = ""] of inside.matchAll(/<(?:\w+:)?c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g)) {
        const letters = /\br="([A-Z]+)\d+"/.exec(marks)?.[1];
        const column = letters ? [...letters].reduce((sum, letter) => sum * 26 + letter.charCodeAt(0) - 64, 0) - 1 : cells.length;
        const type = /\bt="(\w+)"/.exec(marks)?.[1];
        const raw = /<(?:\w+:)?v(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?v>/.exec(body)?.[1] ?? "";
        cells[column] = (type === "s" ? shared[Number(raw)] ?? "" : type === "inlineStr" ? textsIn(body) : unescapeXml(raw)).replace(/\s+/g, " ").trim();
      }
      if (cells.some(Boolean)) rows.push(Array.from(cells, (cell) => cell ?? ""));
      if (rows.length >= 3000) break;
    }
    return rows;
  }));
}
