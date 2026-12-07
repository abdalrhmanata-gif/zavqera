// A ready-made checklist as a spreadsheet: one row per step, with empty
// columns for the owner, the due date, the day it was done and the proof.
// Tab-separated UTF-16 with a byte-order mark (see opportunity-spreadsheet),
// so it opens in columns in Excel under any regional setting and imports
// into Google Sheets as-is.

import { checklistBySlug, checklistChrome, checklistLanguage, checklistPath } from "./checklists.mjs";
import { spreadsheetText, utf16leWithBom } from "./opportunity-spreadsheet.mjs";

/** The address of a checklist's spreadsheet. */
export function checklistSheetPath(slug) {
  return `${checklistPath(slug)}/sheet`;
}

/** The file name offered for download: ASCII, from the slug. .csv, because Excel opens it without a warning. */
export function checklistSheetFileName(slug) {
  return `zavqera-${String(slug).replace(/[^a-z0-9-]/g, "")}.csv`;
}

/** The sheet as text, or null for an unknown slug. */
export function checklistSheetText(slug) {
  const checklist = checklistBySlug(slug);
  if (!checklist) return null;
  const chrome = checklistChrome(checklistLanguage(checklist));
  const rows = checklist.steps.map((step, index) => [index + 1, step.heading, step.detail, step.proof, "", "", "", ""]);
  const link = `https://zavqera.com${checklistPath(slug)}?utm_source=sheet`;
  rows.push(["", "", "", "", "", "", "", ""], ["", `${checklist.title}`, `${chrome.sheetFooter}${link}`, "", "", "", "", ""]);
  return spreadsheetText(chrome.sheetHeaders, rows);
}

/** The bytes to send. */
export function checklistSheetBytes(slug) {
  const text = checklistSheetText(slug);
  return text === null ? null : utf16leWithBom(text);
}
