// Meeting notes → action items, without AI.
//
// People paste the notes of a meeting, an email or a chat thread. We keep the
// lines that are work to do, and on each one we look for two things a person
// writes in many ways: who does it, and by when. Rules only, so the tool is
// free to run and the result is predictable: a line is never rewritten, only
// trimmed, and the owner and the deadline are copied out of the line as the
// person wrote them, never guessed.

import { cleanStep } from "./pasted-plan.mjs";
import { planHeading } from "./plan-heading.mjs";

export const MEETING_MAX_LENGTH = 8000;
export const MEETING_MAX_ITEMS = 40;

// A heading that starts the list of things to do. Lines under it are actions.
const ACTION_HEADING = /^(?:#+\s*)?(?:action items?|actions|next steps|to ?dos?|follow[- ]ups?|tasks|decisions and actions|oppfølging|oppgaver|neste steg|tiltak|aufgaben|nächste schritte|maßnahmen|to-do|actions à mener|prochaines étapes|tâches|acciones|próximos pasos|tareas|المهام|الإجراءات|الخطوات التالية|متابعة)\s*[:：]?\s*$/iu;
// A heading that is something else: what was said, not what is to be done.
const OTHER_HEADING = /^(?:#+\s*)?(?:attendees|participants|present|agenda|notes|discussion|summary|minutes|deltakere|agenda|referat|teilnehmer|tagesordnung|protokoll|participants|ordre du jour|compte rendu|asistentes|orden del día|acta|الحضور|جدول الأعمال|ملاحظات|ملخص)\s*[:：]?\s*$/iu;

// Words that look like a name before a colon but label a line instead.
const NOT_NAMES = new Set(["attendees", "participants", "present", "absent", "apologies", "agenda", "date", "time", "location", "place", "notes", "note", "summary", "subject", "re", "topic", "decision", "decisions", "status", "update", "updates", "next", "action", "actions", "todo", "deltakere", "fravær", "dato", "tid", "sted", "referat", "teilnehmer", "datum", "ort", "thema", "participants", "lieu", "sujet", "asistentes", "fecha", "lugar", "tema", "الحضور", "التاريخ", "المكان", "الموضوع"]);

// "@Sara", "@sara.k", "@Omar_A"
const AT_OWNER = /(?:^|[\s(])@([\p{L}][\p{L}\p{M}0-9._-]{1,30})/u;
// "Sara: send the contract" / "Sara Berg – send the contract"
const LEAD_OWNER = /^([\p{Lu}][\p{L}\p{M}'-]{1,20}(?:\s[\p{Lu}][\p{L}\p{M}'-]{1,20})?)\s*[:–—]\s+(\S.*)$/u;
// "Sara will send…", "Omar to call…", "Sara and Omar will…"
const WILL_OWNER = /^([\p{Lu}][\p{L}\p{M}'-]{1,20}(?:\s(?:and|og|und|et|y|و)\s[\p{Lu}][\p{L}\p{M}'-]{1,20})?)\s+(?:will|to|shall|is going to|skal|vil|wird|soll|va|doit|va a|debe|سوف|سي)\s+(\S.*)$/u;
// "… (Sara)" or "… — Sara" or "… [Owner: Sara]" at the end.
const TAIL_OWNER = /\s*(?:\(\s*|\[\s*|[–—]\s+)(?:owner\s*[:=]\s*|ansvarlig\s*[:=]\s*|verantwortlich\s*[:=]\s*|responsable\s*[:=]\s*|المسؤول\s*[:=]\s*)?([\p{Lu}][\p{L}\p{M}'-]{1,20}(?:\s[\p{Lu}][\p{L}\p{M}'-]{1,20})?)\s*[)\]]?\s*$/u;
// "Owner: Sara" anywhere.
const LABEL_OWNER = /\b(?:owner|assignee|assigned to|ansvarlig|verantwortlich|responsable)\s*[:=]\s*([\p{L}][\p{L}\p{M}'-]{1,20}(?:\s[\p{Lu}][\p{L}\p{M}'-]{1,20})?)/iu;

// Words before a deadline, in the six languages of the app.
const BY = "by|before|due|until|no later than|innen|før|senest|bis|vor|spätestens|avant|d'ici|au plus tard|para el|antes del|antes de|hasta|قبل|بحلول|حتى";
const DAY = "monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tue|tues|wed|thu|thur|thurs|fri|sat|sun|tomorrow|today|tonight|end of (?:day|week|month|quarter)|eod|eow|eom|next week|next month|this week|mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag|i morgen|neste uke|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|morgen|nächste woche|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|demain|la semaine prochaine|lunes|martes|miércoles|jueves|viernes|sábado|domingo|mañana|la próxima semana|الاثنين|الثلاثاء|الأربعاء|الخميس|الجمعة|السبت|الأحد|غدا|غدًا|الأسبوع القادم";
const MONTH = "jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|januar|februar|mars|april|mai|juni|juli|august|september|oktober|november|desember|dezember|janvier|février|avril|juin|juillet|août|septembre|octobre|novembre|décembre|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre";
const DATE = `\\d{4}-\\d{1,2}-\\d{1,2}|\\d{1,2}[./]\\d{1,2}(?:[./]\\d{2,4})?|\\d{1,2}\\.?\\s*(?:${MONTH})\\.?(?:\\s+\\d{4})?|(?:${MONTH})\\.?\\s+\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s+\\d{4})?|(?:${DAY})`;
const DUE = new RegExp(`(?:^|[\\s,(\\[–—-])(?:(?:${BY})\\s+(?:the\\s+|le\\s+|el\\s+|den\\s+)?(${DATE})|(${DATE.replace(`|(?:${DAY})`, "")})|((?:${DAY})))(?=$|[\\s.,;:!?)\\]])`, "iu");
const DUE_ONLY_WITH_BY = new RegExp(`(?:^|[\\s,(\\[–—-])(?:${BY})\\s+(?:the\\s+|le\\s+|el\\s+|den\\s+)?(${DATE})(?=$|[\\s.,;:!?)\\]])`, "iu");

// Verbs that open an instruction, so a line without an owner or a date is still a task.
const ACTION_VERB = /^(?:add|ask|book|buy|call|cancel|check|clean|confirm|contact|create|decide|deliver|draft|email|file|finish|fix|follow up|get|hire|invite|order|organi[sz]e|pay|plan|post|prepare|print|publish|review|schedule|send|set up|share|sign|submit|test|update|upload|write|ring|send|sjekk|bestill|lag|oppdater|skriv|send|prüfen|senden|erstellen|bestellen|anrufen|aktualisieren|envoyer|appeler|préparer|vérifier|mettre à jour|réserver|enviar|llamar|preparar|revisar|actualizar|reservar|أرسل|اتصل|جهّز|جهز|راجع|حدّث|حدث|احجز|اكتب)\b/iu;

function stripDue(text, match) {
  if (!match) return text;
  return (text.slice(0, match.index) + text.slice(match.index + match[0].length)).replace(/\s{2,}/g, " ").replace(/[\s,;–—-]+$/u, "").trim();
}

/** One line as `{ task, owner, due }`, or null when the line is not a task. */
export function parseActionLine(raw, { underActions = false } = {}) {
  let text = cleanStep(raw);
  if (!text || text.length < 3) return null;
  let owner = "";

  const at = AT_OWNER.exec(text);
  if (at) {
    owner = at[1];
    text = text.replace(at[0], at[0].startsWith("@") ? "" : at[0][0]).replace(/\s{2,}/g, " ").trim();
  }
  if (!owner) {
    const label = LABEL_OWNER.exec(text);
    if (label) {
      owner = label[1];
      text = (text.slice(0, label.index) + text.slice(label.index + label[0].length)).replace(/[\s,;([–—-]+$/u, "").replace(/\s{2,}/g, " ").trim();
    }
  }
  if (!owner) {
    const lead = LEAD_OWNER.exec(text);
    if (lead && NOT_NAMES.has(lead[1].toLocaleLowerCase())) return null;
    if (lead) { owner = lead[1]; text = lead[2]; }
  }
  if (!owner) {
    const will = WILL_OWNER.exec(text);
    if (will) { owner = will[1]; text = will[2]; }
  }
  if (!owner) {
    const tail = TAIL_OWNER.exec(text);
    // "… — Sara" only counts when what is left still reads as a task.
    if (tail && tail.index > 8) { owner = tail[1]; text = text.slice(0, tail.index).trim(); }
  }

  // A bare weekday counts as a deadline only on a line that is already a task.
  let dueMatch = DUE_ONLY_WITH_BY.exec(text);
  if (!dueMatch && (owner || underActions || ACTION_VERB.test(text))) dueMatch = DUE.exec(text);
  const due = dueMatch ? (dueMatch[1] || dueMatch[2] || dueMatch[3] || "").trim() : "";
  text = stripDue(text, dueMatch).replace(/^[,;:–—-]\s*/u, "");
  if (!text) return null;
  text = text.charAt(0).toLocaleUpperCase() + text.slice(1);

  const isTask = Boolean(owner || due || underActions || ACTION_VERB.test(text));
  return isTask ? { task: text, owner, due } : null;
}

/**
 * The action items in meeting notes: `{ items, skipped }`. `skipped` counts
 * the lines that were read as discussion, not as work to do, so the page can
 * say so instead of dropping them silently.
 */
export function parseMeetingNotes(value) {
  const source = String(value ?? "").slice(0, MEETING_MAX_LENGTH).replace(/\r\n?/g, "\n");
  const items = [];
  let skipped = 0;
  let section = "none";
  for (const raw of source.split("\n")) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const plain = trimmed.replace(/^[*_#\s]+|[*_\s]+$/g, "");
    if (ACTION_HEADING.test(plain)) { section = "actions"; continue; }
    if (OTHER_HEADING.test(plain)) { section = "other"; continue; }
    const item = parseActionLine(trimmed, { underActions: section === "actions" });
    if (item) {
      if (!items.some((existing) => existing.task.toLocaleLowerCase() === item.task.toLocaleLowerCase())) items.push(item);
    } else {
      skipped += 1;
    }
    if (items.length >= MEETING_MAX_ITEMS) break;
  }
  return { items, skipped };
}

/** The items as lines a person can paste anywhere: "Task — Owner — by Due". */
export function actionItemsText(items) {
  return items.map((item) => [item.task, item.owner, item.due && `(${item.due})`].filter(Boolean).join(" — ")).join("\n");
}

/** The items as steps for ZAVQERA's paste flow, owner and date kept in the text. */
export function actionItemsAsPlan(items, title = "") {
  return [planHeading(title), ...items.map((item) => `- ${[item.task, item.owner && `(${item.owner})`, item.due && `– ${item.due}`].filter(Boolean).join(" ")}`)].filter(Boolean).join("\n");
}

export const MEETING_EXAMPLE = `Weekly ops meeting – 8 Dec

Attendees: Sara, Omar, Lena

Notes
- Q4 numbers look good, churn is down
- Discussed the new onboarding flow

Action items
- Sara: send the updated contract to Acme by Friday
- @Omar book the venue for the team day
- Lena will review the month-end close checklist before 15 Dec
- Update the pricing page (Omar)
- Call the accountant about the VAT return by tomorrow`;
