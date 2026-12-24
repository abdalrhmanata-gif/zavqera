// Rows copied from Excel or Google Sheets (tab-separated) or a CSV file →
// checklist steps with an owner, a due date and the proof to keep. The header
// row is recognised in six languages; without one, the first column is the
// task. Rules only: nothing is guessed that is not in a cell.

import { planHeading } from "./plan-heading.mjs";
export const IMPORT_LIMITS = Object.freeze({ chars: 60000, rows: 60, cell: 160 });

const COLUMNS = {
  task: /^(task name|task|tasks|step|steps|item|action|activity|to ?do|what|description|title|oppgave|steg|aufgabe|schritt|tâche|étape|tarea|paso|المهمة|الخطوة|البند)$/iu,
  owner: /^(owner|assignee|assigned to|responsible|who|person|ansvarlig|hvem|verantwortlich|wer|responsable|qui|quién|المسؤول|من)$/iu,
  due: /^(due|due date|deadline|date|when|by|frist|dato|når|termin|datum|fällig|échéance|date limite|quand|fecha|fecha límite|cuándo|الموعد|التاريخ|متى)$/iu,
  proof: /^(proof|evidence|proof to keep|notes?|comment|bevis|nachweis|preuve|prueba|الإثبات|ملاحظة)$/iu,
};

/** One CSV line → cells, with quotes and doubled quotes handled. */
function splitCsvLine(line, separator) {
  const cells = [];
  let current = "";
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (quoted) {
      if (char === '"' && line[index + 1] === '"') { current += '"'; index += 1; }
      else if (char === '"') quoted = false;
      else current += char;
    } else if (char === '"' && current.trim() === "") { quoted = true; current = ""; }
    else if (char === separator) { cells.push(current); current = ""; }
    else current += char;
  }
  cells.push(current);
  return cells;
}

/** Text → rows of cells. Tabs win (a paste from a spreadsheet); else ; or , by count. */
export function splitRows(value) {
  const text = String(value ?? "").slice(0, IMPORT_LIMITS.chars).replace(/^﻿/, "").replace(/\r\n?/g, "\n");
  const lines = text.split("\n").filter((line) => line.trim());
  if (!lines.length) return [];
  const sample = lines.slice(0, 5).join("\n");
  const count = (char) => (sample.match(new RegExp(char === "\t" ? "\t" : `\\${char}`, "g")) || []).length;
  const separator = count("\t") ? "\t" : count(";") > count(",") ? ";" : count(",") ? "," : null;
  return lines.map((line) => (separator ? splitCsvLine(line, separator) : [line]).map((cell) => cell.replace(/\s+/g, " ").trim().slice(0, IMPORT_LIMITS.cell)));
}

/** Which column holds what, from a header row; null when the first row is not a header. */
export function headerMap(row) {
  const map = {};
  row.forEach((cell, index) => {
    const name = String(cell).replace(/[:*]/g, "").trim();
    for (const [key, pattern] of Object.entries(COLUMNS)) {
      if (map[key] === undefined && pattern.test(name)) { map[key] = index; break; }
    }
  });
  return map.task !== undefined ? map : null;
}

/** Rows → { steps: [{ task, owner, due, proof }], header: boolean, skipped }. */
export function importRows(value) {
  const rows = splitRows(value);
  if (!rows.length) return { steps: [], header: false, skipped: 0 };
  const map = headerMap(rows[0]);
  const body = map ? rows.slice(1) : rows;
  const columns = map ?? { task: 0 };
  // A first column of numbers ("1", "2.") is a step number, not the task.
  if (!map && body.length > 1 && body.every((row) => /^\d+[.)]?$/.test(row[0] ?? "")) && body.some((row) => row[1])) columns.task = 1;
  const steps = [];
  let skipped = 0;
  for (const row of body) {
    const task = row[columns.task] ?? "";
    if (!task || /^\d+[.)]?$/.test(task)) { skipped += 1; continue; }
    steps.push({ task, owner: columns.owner !== undefined ? row[columns.owner] ?? "" : "", due: columns.due !== undefined ? row[columns.due] ?? "" : "", proof: columns.proof !== undefined ? row[columns.proof] ?? "" : "" });
    if (steps.length >= IMPORT_LIMITS.rows) break;
  }
  return { steps, header: Boolean(map), skipped };
}

/** Steps for ZAVQERA's paste flow, owner, date and proof kept in the text. */
export function importAsPlan(steps, title = "") {
  return [planHeading(title), ...steps.map((step) => `- ${[step.task, step.owner && `(${step.owner})`, step.due && `– ${step.due}`, step.proof && `[proof: ${step.proof}]`].filter(Boolean).join(" ")}`)].filter(Boolean).join("\n");
}

export const IMPORT_EXAMPLE = "Task\tOwner\tDue\tProof\nSend the welcome email\tSara\t2026-12-10\tLink to the sent email\nSet up the laptop\tOmar\t2026-12-11\tAsset number\nAdd to payroll\tLena\t2026-12-12\tPayroll confirmation\nBook the first-week check-in\tSara\t2026-12-15\tCalendar invite";
