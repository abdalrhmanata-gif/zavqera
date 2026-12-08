// A month-end close calendar: the close steps spread over the first business
// days of the next month, each with a date, ready for a calendar. Weekends are
// skipped; public holidays differ by country, so the page asks people to move
// a step by hand when one falls on a holiday instead of guessing them.

import { planHeading } from "./plan-heading.mjs";
import { addDays } from "./plan-dates.mjs";
import { foldLine, icsText } from "./plan-dates.mjs";

export const CLOSE_LIMITS = Object.freeze({ days: 15, steps: 25 });

/** The close steps people start from, in each language of the app. */
export const CLOSE_STEPS = Object.freeze({
  en: ["Collect statements and documents", "Reconcile every bank account", "Reconcile credit cards and loans", "Review accounts receivable", "Review accounts payable", "Record accruals and prepaid expenses", "Reconcile payroll", "Record depreciation and other recurring entries", "Review the profit and loss and the balance sheet", "Lock the period", "Send the month's report"],
  nb: ["Samle kontoutskrifter og bilag", "Avstem alle bankkontoer", "Avstem kredittkort og lån", "Gå gjennom kundefordringer", "Gå gjennom leverandørgjeld", "Bokfør periodiseringer og forskuddsbetalinger", "Avstem lønn", "Bokfør avskrivninger og andre faste posteringer", "Gå gjennom resultat og balanse", "Lås perioden", "Send månedsrapporten"],
  ar: ["اجمع كشوف الحسابات والمستندات", "طابق كل حساب بنكي", "طابق بطاقات الائتمان والقروض", "راجع الذمم المدينة", "راجع الذمم الدائنة", "سجّل المستحقات والمدفوعات المقدمة", "طابق الرواتب", "سجّل الإهلاك والقيود المتكررة الأخرى", "راجع قائمة الدخل والميزانية", "أقفل الفترة", "أرسل تقرير الشهر"],
  es: ["Reunir extractos y documentos", "Conciliar cada cuenta bancaria", "Conciliar tarjetas de crédito y préstamos", "Revisar cuentas por cobrar", "Revisar cuentas por pagar", "Registrar devengos y gastos anticipados", "Conciliar nóminas", "Registrar amortizaciones y otros asientos recurrentes", "Revisar la cuenta de resultados y el balance", "Cerrar el periodo", "Enviar el informe del mes"],
  fr: ["Rassembler relevés et justificatifs", "Rapprocher chaque compte bancaire", "Rapprocher cartes de crédit et emprunts", "Revoir les créances clients", "Revoir les dettes fournisseurs", "Enregistrer charges à payer et charges constatées d'avance", "Rapprocher la paie", "Enregistrer amortissements et écritures récurrentes", "Revoir le compte de résultat et le bilan", "Clôturer la période", "Envoyer le rapport du mois"],
  de: ["Kontoauszüge und Belege sammeln", "Jedes Bankkonto abstimmen", "Kreditkarten und Darlehen abstimmen", "Forderungen prüfen", "Verbindlichkeiten prüfen", "Abgrenzungen und Vorauszahlungen buchen", "Lohn abstimmen", "Abschreibungen und andere wiederkehrende Buchungen erfassen", "GuV und Bilanz prüfen", "Periode sperren", "Monatsbericht senden"],
});

function isWeekend(iso) {
  const day = new Date(`${iso}T00:00:00Z`).getUTCDay();
  return day === 0 || day === 6;
}

/** The first `count` business days (Mon–Fri) of the month after `month` ("YYYY-MM"). */
export function businessDaysAfter(month, count) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(String(month ?? ""))) return [];
  const [year, monthNumber] = month.split("-").map(Number);
  const next = monthNumber === 12 ? `${year + 1}-01-01` : `${year}-${String(monthNumber + 1).padStart(2, "0")}-01`;
  const days = [];
  let date = next;
  while (days.length < count) {
    if (!isWeekend(date)) days.push(date);
    date = addDays(date, 1);
  }
  return days;
}

/**
 * The close plan: each step on a business day, in order, spread evenly over
 * `days` business days. Returns [{ step, date, day }] where `day` is the
 * business-day number (1 = first business day of the new month).
 */
export function closeSchedule({ month, days = 5, steps }) {
  const count = Math.max(1, Math.min(CLOSE_LIMITS.days, Math.floor(Number(days) || 0)));
  const list = (Array.isArray(steps) ? steps : []).map((step) => String(step).trim()).filter(Boolean).slice(0, CLOSE_LIMITS.steps);
  const dates = businessDaysAfter(month, count);
  if (!dates.length || !list.length) return [];
  return list.map((step, index) => {
    const day = Math.min(count, 1 + Math.floor((index * count) / list.length));
    return { step, date: dates[day - 1], day };
  });
}

/** The schedule as an .ics calendar: one all-day event per step. */
export function closeCalendarIcs(schedule, { month, now = new Date() } = {}) {
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ZAVQERA//Month-end close//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  schedule.forEach((item, index) => {
    const start = item.date.replace(/-/g, "");
    const end = addDays(item.date, 1).replace(/-/g, "");
    lines.push("BEGIN:VEVENT", `UID:close-${month}-${index + 1}@zavqera.com`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${start}`, `DTEND;VALUE=DATE:${end}`, foldLine(`SUMMARY:${icsText(`${item.step} (BD${item.day})`)}`), foldLine(`DESCRIPTION:${icsText("Month-end close, made with ZAVQERA: https://zavqera.com/month-end-close-calendar")}`), "TRANSP:TRANSPARENT", "END:VEVENT");
  });
  lines.push("END:VCALENDAR");
  return `${lines.join("\r\n")}\r\n`;
}

/** The schedule as steps for ZAVQERA's paste flow, the date kept in the text. */
export function closeAsPlan(schedule, title = "") {
  return [planHeading(title), ...schedule.map((item) => `- ${item.step} – ${item.date}`)].filter(Boolean).join("\n");
}
