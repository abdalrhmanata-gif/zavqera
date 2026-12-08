// A handover note for a shift or a project: what was done, what is still open,
// what to watch. Open items become steps the next person owns.

import { planHeading } from "./plan-heading.mjs";
export const HANDOVER_SECTIONS = Object.freeze({
  shift: Object.freeze(["done", "open", "watch", "contacts"]),
  project: Object.freeze(["status", "open", "decisions", "risks", "access", "contacts"]),
});

export const HANDOVER_LIMITS = Object.freeze({ lines: 40, chars: 200 });

/** Non-empty, trimmed lines without bullets, capped. */
export function handoverLines(text, limit = HANDOVER_LIMITS.lines) {
  return String(text ?? "")
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)]|\[[ xX]?\])\s*/, "").trim().slice(0, HANDOVER_LIMITS.chars))
    .filter(Boolean)
    .slice(0, limit);
}

/** The open items as a ZAVQERA plan, owned by the person taking over, closed by a confirmation step. */
export function handoverAsPlan({ title = "", to = "", open = "", confirm = "" } = {}) {
  const who = String(to).trim();
  const tag = who ? ` (${who})` : "";
  const steps = handoverLines(open).map((line) => `- ${line}${tag}`);
  if (confirm) steps.push(`- ${confirm}${tag}`);
  return [planHeading(title), ...steps].filter(Boolean).join("\n");
}
