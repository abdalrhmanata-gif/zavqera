// A work completion report a business sends its client: what was done, when,
// by whom, with a note of proof on each line. No server and no account: the
// report lives in the page, prints to PDF, and can be shared as a link that
// carries the report in the address fragment (after "#"), which browsers
// never send to a server.

import { planHeading } from "./plan-heading.mjs";
import { cleanStep } from "./pasted-plan.mjs";

export const REPORT_LIMITS = Object.freeze({ field: 120, note: 600, items: 30, item: 140, proof: 160 });

function text(value, max) {
  return String(value ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

/**
 * Work lines → items. A line may carry its proof after " | ", " – proof: "
 * or " (proof: …)", e.g. "Cleaned the kitchen | photo before and after".
 */
export function parseWorkLines(value) {
  const items = [];
  for (const raw of String(value ?? "").replace(/\r\n?/g, "\n").split("\n")) {
    if (!raw.trim()) continue;
    let line = raw;
    let proof = "";
    const split = /\s*(?:\||\s[–—-]\s*proof\s*:|\(\s*proof\s*:)\s*/iu.exec(line);
    if (split) {
      proof = line.slice(split.index + split[0].length).replace(/\)\s*$/u, "");
      line = line.slice(0, split.index);
    }
    const task = cleanStep(line);
    if (task.length < 2) continue;
    items.push({ task: text(task, REPORT_LIMITS.item), proof: text(proof, REPORT_LIMITS.proof) });
    if (items.length >= REPORT_LIMITS.items) break;
  }
  return items;
}

/** A report with every field present, trimmed and within its limit. */
export function cleanReport(value) {
  const source = value && typeof value === "object" ? value : {};
  const items = Array.isArray(source.items) ? source.items : [];
  return {
    business: text(source.business, REPORT_LIMITS.field),
    client: text(source.client, REPORT_LIMITS.field),
    job: text(source.job, REPORT_LIMITS.field),
    date: /^\d{4}-\d{2}-\d{2}$/.test(String(source.date ?? "")) ? String(source.date) : "",
    by: text(source.by, REPORT_LIMITS.field),
    note: text(source.note, REPORT_LIMITS.note),
    items: items.slice(0, REPORT_LIMITS.items).map((item) => ({
      task: text(item?.task, REPORT_LIMITS.item),
      proof: text(item?.proof, REPORT_LIMITS.proof),
    })).filter((item) => item.task),
  };
}

function toBase64Url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64 + "===".slice((base64.length + 3) % 4));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

/** The report as a compact string for the link fragment. */
export function encodeReport(report) {
  const clean = cleanReport(report);
  const compact = [clean.business, clean.client, clean.job, clean.date, clean.by, clean.note, clean.items.map((item) => [item.task, item.proof])];
  return toBase64Url(new TextEncoder().encode(JSON.stringify(compact)));
}

/** The report in a link fragment, or null when it cannot be read. */
export function decodeReport(code) {
  try {
    const parsed = JSON.parse(new TextDecoder().decode(fromBase64Url(String(code ?? ""))));
    if (!Array.isArray(parsed) || parsed.length !== 7 || !Array.isArray(parsed[6])) return null;
    const [business, client, job, date, by, note, items] = parsed;
    const report = cleanReport({ business, client, job, date, by, note, items: items.map((pair) => ({ task: pair?.[0], proof: pair?.[1] })) });
    return report.items.length ? report : null;
  } catch {
    return null;
  }
}

/** The report's lines as steps for ZAVQERA's paste flow, proof kept in the text. */
export function reportAsPlan(report) {
  const clean = cleanReport(report);
  const title = [clean.job, clean.client].filter(Boolean).join(" – ");
  return [planHeading(title), ...clean.items.map((item) => `- ${item.task}${item.proof ? ` (proof: ${item.proof})` : ""}`)].filter(Boolean).join("\n");
}

export const REPORT_EXAMPLE = {
  business: "Brightline Cleaning",
  client: "Harbour Street Offices",
  job: "End-of-tenancy deep clean, 3rd floor",
  by: "Maria and Tom",
  note: "Two stained carpet tiles near the window could not be fully cleaned; we recommend replacing them.",
  lines: "Kitchen degreased, oven and fridge cleaned | photos before and after\nWindows cleaned inside and out | photo of each room\nCarpets vacuumed and spot-treated | 2 tiles still stained, see note\nBathrooms descaled and disinfected | checklist signed by Maria\nRubbish removed, 6 bags | disposal receipt #4471\nKeys returned to reception | signed by J. Olsen at 16:40",
};
