// The free tool that fits each checklist, so a reader who arrives on a
// checklist finds the tool for the same job (and search engines find the tool).
// Translated checklists use the English checklist they translate (`en`).

const TOOL_FOR = {
  "employee-onboarding-checklist": "onboarding",
  "employee-offboarding-checklist": "handover",
  "client-onboarding-checklist": "raci",
  "month-end-close-checklist": "close",
  "project-handoff-checklist": "handover",
  "website-launch-checklist": "raci",
  "vendor-onboarding-checklist": "excel",
  "move-in-move-out-inspection-checklist": "report",
  "quarterly-access-review-checklist": "excel",
  "restaurant-opening-closing-checklist": "rota",
  "kitchen-cleaning-schedule": "rota",
  "short-stay-turnover-cleaning-checklist": "report",
};

export const CHECKLIST_TOOLS = Object.freeze({
  onboarding: "/30-60-90-onboarding-plan",
  handover: "/handover-template",
  raci: "/raci-matrix-generator",
  close: "/month-end-close-calendar",
  excel: "/excel-to-checklist",
  report: "/work-completion-report",
  rota: "/duty-rota-generator",
});

const TEXT = {
  en: { heading: "Free tool for this job", open: "Open the free tool", onboarding: ["30-60-90 day onboarding plan", "Enter the start date and get every step dated and owned."], handover: ["Handover template", "Write the handover in minutes and carry the open items forward."], raci: ["RACI matrix generator", "Make sure every task has one owner before you start."], close: ["Month-end close calendar", "Get every close step dated by working day, ready for your calendar."], excel: ["Excel to checklist", "Paste your spreadsheet and get a checklist with owners and dates."], report: ["Work completion report", "Show what was done, with proof, in a report you can share or print."], rota: ["Duty rota generator", "Share the daily tasks fairly across the team in one minute."] },
  nb: { heading: "Gratis verktøy for denne jobben", open: "Åpne det gratis verktøyet", onboarding: ["30-60-90-dagers onboardingplan", "Skriv inn startdatoen og få hvert steg datert og med ansvarlig."], handover: ["Overleveringsmal", "Skriv overleveringen på minutter og før de åpne punktene videre."], raci: ["RACI-matrisegenerator", "Sørg for at hver oppgave har én eier før dere starter."], close: ["Kalender for månedsavslutning", "Få hvert avslutningssteg datert etter virkedag, klart for kalenderen."], excel: ["Excel til sjekkliste", "Lim inn regnearket og få en sjekkliste med ansvarlige og datoer."], report: ["Rapport over utført arbeid", "Vis hva som er gjort, med bevis, i en rapport du kan dele eller skrive ut."], rota: ["Vaktlistegenerator", "Fordel de daglige oppgavene rettferdig i teamet på ett minutt."] },
  ar: { heading: "أداة مجانية لهذا العمل", open: "افتح الأداة المجانية", onboarding: ["خطة استقبال 30-60-90 يومًا", "أدخل تاريخ البدء واحصل على كل خطوة مؤرّخة ولها مسؤول."], handover: ["قالب التسليم", "اكتب التسليم في دقائق وانقل البنود المفتوحة إلى من يستلم."], raci: ["مولّد مصفوفة RACI", "تأكد أن لكل مهمة مسؤولًا واحدًا قبل أن تبدأ."], close: ["تقويم إقفال نهاية الشهر", "كل خطوة إقفال مؤرّخة بيوم العمل، جاهزة لتقويمك."], excel: ["من Excel إلى قائمة مهام", "الصق جدولك واحصل على قائمة مهام بالمسؤولين والتواريخ."], report: ["تقرير إنجاز العمل", "اعرض ما أُنجز مع الإثبات في تقرير تشاركه أو تطبعه."], rota: ["مولّد جدول المناوبات", "وزّع المهام اليومية على الفريق بعدل في دقيقة."] },
  es: { heading: "Herramienta gratis para este trabajo", open: "Abrir la herramienta gratis", onboarding: ["Plan de incorporación 30-60-90 días", "Indica la fecha de inicio y obtén cada paso con fecha y responsable."], handover: ["Plantilla de traspaso", "Escribe el traspaso en minutos y traslada los pendientes."], raci: ["Generador de matriz RACI", "Asegúrate de que cada tarea tenga un único responsable antes de empezar."], close: ["Calendario de cierre de mes", "Cada paso del cierre fechado por día hábil, listo para tu calendario."], excel: ["De Excel a checklist", "Pega tu hoja de cálculo y obtén una checklist con responsables y fechas."], report: ["Informe de trabajo realizado", "Muestra lo hecho, con pruebas, en un informe para compartir o imprimir."], rota: ["Generador de turnos", "Reparte las tareas diarias de forma justa en un minuto."] },
  fr: { heading: "Outil gratuit pour ce travail", open: "Ouvrir l'outil gratuit", onboarding: ["Plan d'intégration 30-60-90 jours", "Indiquez la date d'arrivée et obtenez chaque étape datée et attribuée."], handover: ["Modèle de passation", "Rédigez la passation en quelques minutes et reportez les points ouverts."], raci: ["Générateur de matrice RACI", "Vérifiez que chaque tâche a un seul responsable avant de commencer."], close: ["Calendrier de clôture mensuelle", "Chaque étape de clôture datée en jours ouvrés, prête pour votre agenda."], excel: ["D'Excel à la checklist", "Collez votre tableur et obtenez une checklist avec responsables et dates."], report: ["Rapport de fin de travaux", "Montrez ce qui a été fait, preuves à l'appui, dans un rapport à partager ou imprimer."], rota: ["Générateur de planning de permanences", "Répartissez les tâches quotidiennes équitablement en une minute."] },
  de: { heading: "Kostenloses Tool für diese Aufgabe", open: "Kostenloses Tool öffnen", onboarding: ["30-60-90-Tage-Onboardingplan", "Gib das Startdatum ein und erhalte jeden Schritt datiert und zugewiesen."], handover: ["Übergabevorlage", "Schreibe die Übergabe in Minuten und trage offene Punkte weiter."], raci: ["RACI-Matrix-Generator", "Sorge dafür, dass jede Aufgabe genau eine verantwortliche Person hat."], close: ["Kalender für den Monatsabschluss", "Jeder Abschlussschritt nach Arbeitstag datiert, bereit für deinen Kalender."], excel: ["Von Excel zur Checkliste", "Füge deine Tabelle ein und erhalte eine Checkliste mit Verantwortlichen und Terminen."], report: ["Arbeitsnachweis-Bericht", "Zeige mit Nachweis, was erledigt wurde, in einem Bericht zum Teilen oder Drucken."], rota: ["Dienstplan-Generator", "Verteile die täglichen Aufgaben in einer Minute fair im Team."] },
};

/** The free tool for a checklist in its own language, or null when none fits. */
export function checklistTool(checklist, lang = "en") {
  const key = TOOL_FOR[checklist?.en ?? checklist?.slug];
  if (!key) return null;
  const text = TEXT[lang] ?? TEXT.en;
  const [name, pitch] = text[key];
  return { href: CHECKLIST_TOOLS[key], name, pitch, heading: text.heading, open: text.open };
}

export const CHECKLIST_TOOL_LANGUAGES = Object.freeze(Object.keys(TEXT));
