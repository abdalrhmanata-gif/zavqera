// A 30-60-90 day onboarding plan: the steps before and after a start date,
// each owned by HR, IT, the manager, a buddy or the new hire, each dated.
// The steps are a common pattern, not legal advice; people edit them freely.

import { planHeading } from "./plan-heading.mjs";
import { addDays } from "./plan-dates.mjs";

export const ONBOARDING_OWNERS = Object.freeze(["hr", "it", "manager", "buddy", "hire"]);

// [days from the start date, owner]
const SHAPE = [[-7, "hr"], [-5, "it"], [-3, "manager"], [0, "manager"], [0, "it"], [1, "hr"], [3, "buddy"], [7, "manager"], [30, "manager"], [30, "hire"], [45, "hire"], [60, "manager"], [90, "manager"], [90, "hr"]];

const TEXT = {
  en: ["Send the offer pack and first-day details", "Order the laptop and create the accounts", "Plan the first week and book the welcome meeting", "Welcome, tour and introductions", "Hand over the laptop, access and security briefing", "Complete the payroll, tax and emergency-contact forms", "Lunch and a walk through how work gets done", "Agree goals for the first 30 days", "30-day check-in: what is going well, what is unclear", "Finish the core training", "Own a first piece of work end to end", "60-day review against the goals", "90-day review and decision on the probation period", "Collect feedback on the onboarding"],
  nb: ["Send tilbudspakke og informasjon om første dag", "Bestill PC og opprett kontoer", "Planlegg første uke og book velkomstmøtet", "Velkommen, omvisning og introduksjoner", "Overlever PC, tilganger og sikkerhetsgjennomgang", "Fyll ut lønns-, skatte- og pårørendeskjema", "Lunsj og en gjennomgang av hvordan arbeidet gjøres", "Bli enige om mål for de første 30 dagene", "30-dagerssamtale: hva går bra, hva er uklart", "Fullfør grunnopplæringen", "Ta ansvar for en første oppgave fra start til slutt", "60-dagersgjennomgang mot målene", "90-dagersgjennomgang og avgjørelse om prøvetiden", "Samle tilbakemeldinger på onboardingen"],
  ar: ["أرسل ملف العرض وتفاصيل اليوم الأول", "اطلب الحاسوب وأنشئ الحسابات", "خطّط للأسبوع الأول واحجز اجتماع الترحيب", "الترحيب والجولة والتعارف", "تسليم الحاسوب والصلاحيات وشرح الأمان", "إكمال نماذج الرواتب والضرائب وجهة الاتصال في الطوارئ", "غداء وجولة في طريقة سير العمل", "الاتفاق على أهداف أول 30 يومًا", "مراجعة الثلاثين يومًا: ما الذي يسير جيدًا وما غير الواضح", "إكمال التدريب الأساسي", "تولّي أول مهمة من بدايتها إلى نهايتها", "مراجعة الستين يومًا مقابل الأهداف", "مراجعة التسعين يومًا وقرار فترة التجربة", "جمع الملاحظات عن تجربة الاستقبال"],
  es: ["Enviar el paquete de oferta y los detalles del primer día", "Pedir el portátil y crear las cuentas", "Planificar la primera semana y reservar la reunión de bienvenida", "Bienvenida, visita y presentaciones", "Entregar el portátil, los accesos y la sesión de seguridad", "Completar los formularios de nómina, impuestos y contacto de emergencia", "Comida y repaso de cómo se trabaja", "Acordar los objetivos de los primeros 30 días", "Revisión de los 30 días: qué va bien, qué no está claro", "Terminar la formación básica", "Encargarse de un primer trabajo de principio a fin", "Revisión de los 60 días frente a los objetivos", "Revisión de los 90 días y decisión sobre el periodo de prueba", "Recoger opiniones sobre la incorporación"],
  fr: ["Envoyer le dossier d'offre et les infos du premier jour", "Commander l'ordinateur et créer les comptes", "Préparer la première semaine et réserver la réunion d'accueil", "Accueil, visite et présentations", "Remettre l'ordinateur, les accès et le point sécurité", "Remplir les formulaires de paie, d'impôts et de contact d'urgence", "Déjeuner et tour de la façon de travailler", "Fixer les objectifs des 30 premiers jours", "Point des 30 jours : ce qui va bien, ce qui n'est pas clair", "Terminer la formation de base", "Prendre en charge un premier travail de bout en bout", "Bilan des 60 jours par rapport aux objectifs", "Bilan des 90 jours et décision sur la période d'essai", "Recueillir les retours sur l'intégration"],
  de: ["Angebotsunterlagen und Infos zum ersten Tag senden", "Laptop bestellen und Konten anlegen", "Erste Woche planen und Begrüßungstermin buchen", "Begrüßung, Rundgang und Vorstellung", "Laptop, Zugänge und Sicherheitseinweisung übergeben", "Lohn-, Steuer- und Notfallkontakt-Formulare ausfüllen", "Mittagessen und Einführung, wie hier gearbeitet wird", "Ziele für die ersten 30 Tage vereinbaren", "30-Tage-Gespräch: was gut läuft, was unklar ist", "Grundschulung abschließen", "Eine erste Aufgabe von Anfang bis Ende übernehmen", "60-Tage-Gespräch zu den Zielen", "90-Tage-Gespräch und Entscheidung zur Probezeit", "Feedback zum Onboarding einholen"],
};

export const ONBOARDING_LANGUAGES = Object.freeze(Object.keys(TEXT));

// Steps never land on a weekend: before day one they move back to Friday,
// after it forward to Monday. Day one itself stays where the user put it.
function workday(iso, offset) {
  if (offset === 0) return iso;
  const day = new Date(`${iso}T12:00:00Z`).getUTCDay();
  if (day === 6) return addDays(iso, offset < 0 ? -1 : 2);
  if (day === 0) return addDays(iso, offset < 0 ? -2 : 1);
  return iso;
}

/** The plan for a start date: [{ text, owner, offset, date, phase }]. */
export function onboardingPlan({ start, lang = "en" }) {
  const steps = TEXT[lang] ?? TEXT.en;
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(String(start ?? ""));
  return SHAPE.map(([offset, owner], index) => ({
    text: steps[index],
    owner,
    offset,
    date: valid ? workday(addDays(start, offset), offset) : "",
    phase: offset < 0 ? "before" : offset <= 30 ? "first30" : offset <= 60 ? "to60" : "to90",
  }));
}

/** The plan as steps for ZAVQERA's paste flow; owner names replace roles where given. */
export function onboardingAsPlan(plan, names = {}, title = "") {
  return [planHeading(title), ...plan.map((step) => {
    const who = String(names?.[step.owner] ?? "").trim();
    return `- ${step.text}${who ? ` (${who})` : ""}${step.date ? ` – ${step.date}` : ""}`;
  })].filter(Boolean).join("\n");
}
