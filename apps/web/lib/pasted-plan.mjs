// "Paste any plan": a plan written somewhere else (ChatGPT, Claude, a note,
// an email) becomes a list of steps, with no AI and nothing stored.
//
// The rules are deliberately plain, so the result is predictable:
//   - A list (bullets, numbers, checkboxes, "Step 3:") is the plan. Its top
//     level gives the steps; sub-points are dropped, unless the top level is
//     only a few section names, in which case the sub-points are the steps.
//   - Without any list, every line is a step.
//   - Lines around a list (an assistant's "Sure, here is…" and "Let me
//     know…") are not steps. A heading or a short line ending in ":" before
//     the list names the plan.
// The text a person pasted is theirs: it is cleaned of markdown, never
// rewritten, and shown as plain text.

export const PASTE_MAX_LENGTH = 8000;
export const PASTE_MIN_STEPS = 2;
export const PASTE_MAX_STEPS = 25;
export const PASTE_STEP_MAX_LENGTH = 140;
export const PASTE_TITLE_MAX_LENGTH = 90;

// Digits in any of the scripts the app is written in, plus circled numbers.
const DIGITS = "0-9٠-٩۰-۹";
// "Step 3:" is only a marker and goes; "Week 2:" or "Day 1:" says when, and stays.
const STEP_WORDS = "step|schritt|étape|etape|paso|steg|الخطوة|خطوة";
const TIME_WORDS = "phase|stage|day|week|month|tag|woche|monat|semaine|jour|mois|día|dia|semana|mes|fase|dag|uke|måned|المرحلة|مرحلة|اليوم|يوم|الأسبوع|أسبوع|الشهر|شهر";
const BULLET = /^([-*+•·▪▫◦‣⁃–—»►▶✓✔☐☑✅⬜🔲]|\[[ xX✓]?\])\s+/u;
const NUMBERED = new RegExp(`^(\\(?[${DIGITS}]{1,3}(?:[.):،]|-(?=\\s))|\\(?[a-zA-Z][.)]|[①-⑳]|(?:${STEP_WORDS})\\s*[${DIGITS}]{1,3}\\s*[:.)\\-–—]?)\\s*`, "iu");
const TIMED = new RegExp(`^(?:${TIME_WORDS})\\s*[${DIGITS}]{1,3}\\b`, "iu");
/** "Week 1" alone: a cell of the plan's table, or a label over a list. Not work. */
const ONLY_TIME = new RegExp(`^(?:${TIME_WORDS})\\s*[${DIGITS}]{1,3}\\s*[:：]?$`, "iu");
const HEADING = /^#{1,6}\s+/;
const CHATTER = /^(sure|certainly|absolutely|of course|great|here('s| is| are)|below is|i hope|hope this|let me know|if you('d| would)? like|would you like|feel free|good luck|note:|tip:|بالتأكيد|بالطبع|إليك|اليك|هذه خطة|أتمنى|اتمنى|هل تريد|هل ترغب|إذا أردت|اذا أردت|بالتوفيق|claro|aquí|aqui|espero|por supuesto|bien sûr|voici|j'espère|n'hésitez|gerne|hier ist|ich hoffe|viel erfolg|selvfølgelig|her er|håper|lykke til)(?=[\s!,.:،؛]|$)/iu;

// "Sure! Here is a plan to open a coffee shop:" names the plan, after its chatter.
const LEAD_IN = /^(?:[¡]?(?:sure|certainly|absolutely|of course|great|بالتأكيد|بالطبع|حسناً|حسنا|claro|por supuesto|bien sûr|gerne|klar|selvfølgelig)\s*[!,.،]*\s*)?(?:here(?:'s| is)|below is|إليك|اليك|هذه|aquí tienes|aqui tienes|voici|hier ist|her er)\s+(?:(?:a|an|the|your|un|une|ein|einen|en|et)\s+)?(?:simple\s+|clear\s+|step-by-step\s+|practical\s+)?(?:plan|checklist|roadmap|خطة|قائمة)\s*,?\s*(?:(?:to|for å|for|on|of|para|pour|um)\s+)?(?:(?:لـ|ل)\s*)?/iu;

function stripInline(text) {
  return text
    .replace(/\*\*|__|~~|`/g, "")
    .replace(/(^|\s)[*_](\S[^*_]*\S|\S)[*_](?=\s|$|[.,:;!?])/g, "$1$2")
    .replace(/\[([^\]]+)\]\((?:[^)]+)\)/g, "$1")
    .replace(/[​-‏‪-‮⁦-⁩﻿]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** The text cut at a word near `max`, with an ellipsis when it was cut. */
function clip(text, max) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:.–—-]+$/u, "")}…`;
}

/** One pasted line as a step: markers and markdown gone, a trailing ":" gone. */
export function cleanStep(value) {
  let text = stripInline(String(value ?? ""));
  for (let i = 0; i < 3; i += 1) {
    const before = text;
    text = text.replace(HEADING, "").replace(BULLET, "").replace(NUMBERED, "").trim();
    if (text === before) break;
  }
  text = text.replace(/^[:.)\-–—]\s*/u, "").replace(/\s*:$/u, "").trim();
  return clip(text, PASTE_STEP_MAX_LENGTH);
}

function indentOf(raw) {
  const match = /^[\t ]*/.exec(raw)[0];
  return match.replace(/\t/g, "    ").length;
}

function kindOf(trimmed) {
  if (HEADING.test(trimmed)) return "heading";
  if (BULLET.test(trimmed) || NUMBERED.test(trimmed) || TIMED.test(stripInline(trimmed))) return "item";
  return "text";
}

function unique(steps) {
  const seen = new Set();
  const out = [];
  for (const step of steps) {
    const key = step.toLocaleLowerCase();
    if (!step || seen.has(key)) continue;
    seen.add(key);
    out.push(step);
  }
  return out;
}

/** The plan's name in an assistant's lead-in line, or "" when it has none. */
function titleFromLead(line) {
  const text = stripInline(line).replace(/[:：]\s*$/u, "");
  const match = LEAD_IN.exec(text);
  if (!match) return "";
  const rest = text.slice(match[0].length).trim();
  if (rest.length < 3 || rest.length > PASTE_TITLE_MAX_LENGTH) return "";
  return rest.charAt(0).toLocaleUpperCase() + rest.slice(1);
}

function looksLikeTitle(line) {
  const text = cleanStep(line.trimmed);
  return text.length >= 3 && text.length <= PASTE_TITLE_MAX_LENGTH && !CHATTER.test(stripInline(line.trimmed));
}

/**
 * The plan in a pasted text: `{ title, steps, dropped }`, or null when it
 * holds fewer than two steps. `title` is "" when the text names none.
 * `dropped` counts steps cut because the plan was longer than the limit.
 */
export function parsePastedPlan(value) {
  const source = String(value ?? "").slice(0, PASTE_MAX_LENGTH).replace(/\r\n?/g, "\n");
  const lines = source.split("\n")
    .map((raw) => ({ raw, trimmed: raw.trim(), indent: indentOf(raw) }))
    .filter((line) => line.trimmed && !/^([-*_=]\s*){3,}$/.test(line.trimmed) && !/^\|?[\s:|-]+\|?$/.test(line.trimmed))
    .map((line) => ({ ...line, kind: kindOf(line.trimmed) }));
  if (lines.length === 0) return null;

  // Beside a real list, a bare "Week 1" says when, not what. An assistant's
  // table arrives with one cell per line, and its last column is often that.
  const listed = lines.filter((line) => line.kind === "item" && !ONLY_TIME.test(stripInline(line.trimmed)));
  if (listed.length >= PASTE_MIN_STEPS) for (const line of lines) if (line.kind === "item" && !listed.includes(line)) line.kind = "text";

  const items = lines.filter((line) => line.kind === "item");
  const headings = lines.filter((line) => line.kind === "heading");
  let title = "";
  let steps;

  if (items.length >= PASTE_MIN_STEPS || headings.length >= 3) {
    const firstEntry = lines.findIndex((line) => line.kind !== "text");
    // A first heading followed by more structure names the plan; so does the
    // last short line ending in ":" before the list, unless it is chatter.
    let sections = headings;
    const level = (line) => /^#+/.exec(line.trimmed)[0].length;
    const first = lines[firstEntry];
    const titleHeading = first?.kind === "heading"
      && looksLikeTitle(first)
      && !NUMBERED.test(stripInline(first.trimmed.replace(HEADING, "")))
      && headings.slice(1).every((line) => level(line) > level(first));
    if (titleHeading && (items.length >= PASTE_MIN_STEPS || headings.length >= 4)) {
      title = cleanStep(lines[firstEntry].trimmed);
      sections = headings.slice(1);
    } else {
      const before = lines.slice(0, Math.max(0, firstEntry)).reverse();
      const lead = before.find((line) => looksLikeTitle(line) && /[:：]$/.test(line.trimmed));
      const named = before.map((line) => titleFromLead(line.trimmed)).find(Boolean);
      if (named) title = named;
      else if (lead && !CHATTER.test(stripInline(lead.trimmed).replace(/^[¡¿]/u, ""))) title = cleanStep(lead.trimmed);
    }

    if (items.length === 0) {
      // Only headings ("## Week 1 — Research", "## Week 2 — Build"): each is a step.
      steps = sections.map((line) => cleanStep(line.trimmed));
    } else {
      // The list's top level is the plan; deeper points are details of a
      // step. When the top level is only a couple of section names with the
      // real work underneath, the points underneath are the steps.
      const top = Math.min(...items.map((line) => line.indent));
      const topItems = items.filter((line) => line.indent <= top + 1);
      const nested = items.filter((line) => line.indent > top + 1);
      const chosen = topItems.length < 3 && nested.length >= 3 ? nested : topItems;
      // Under headings, a section with no list of its own is a step too, when
      // the lists are spread over sections. When one section holds the whole
      // list, the others are a table, some code or a note beside the plan.
      const sectionOf = (line) => sections.findLast((heading) => lines.indexOf(heading) < lines.indexOf(line));
      const listSections = new Set(chosen.map(sectionOf));
      const home = listSections.size === 1 ? [...listSections][0] : undefined;
      if (home && !title && looksLikeTitle(home) && /\S\s+\S/u.test(cleanStep(home.trimmed))) title = cleanStep(home.trimmed);
      const orphanSections = home ? [] : sections.filter((heading) => {
        const at = lines.indexOf(heading);
        const next = lines.slice(at + 1).find((line) => line.kind !== "text");
        return !next || next.kind === "heading";
      });
      const ordered = [...chosen, ...orphanSections].sort((a, b) => lines.indexOf(a) - lines.indexOf(b));
      steps = ordered.map((line) => cleanStep(line.trimmed));
    }
  } else {
    // No list: every line that is not chatter is a step, and a first line
    // that names the plan ("Opening the shop:", "# Launch") is its title.
    let rest = lines.filter((line) => !CHATTER.test(stripInline(line.trimmed)));
    if (rest.length > 2 && (rest[0].kind === "heading" || /[:：]$/.test(rest[0].trimmed)) && looksLikeTitle(rest[0])) {
      title = cleanStep(rest[0].trimmed);
      rest = rest.slice(1);
    }
    // One long line with ";" or " then " between parts is a list written inline.
    if (rest.length === 1) {
      const parts = rest[0].trimmed.split(/\s*[;؛]\s*|\s*,?\s+(?:then|danach|ensuite|luego|deretter|ثم)\s+/iu);
      steps = parts.map(cleanStep).map((step) => step.charAt(0).toLocaleUpperCase() + step.slice(1));
    } else {
      steps = rest.map((line) => cleanStep(line.trimmed));
    }
  }

  steps = unique(steps.filter((step) => step.length >= 2));
  if (steps.length < PASTE_MIN_STEPS) return null;
  const dropped = Math.max(0, steps.length - PASTE_MAX_STEPS);
  return { title: title ? clip(title, PASTE_TITLE_MAX_LENGTH) : "", steps: steps.slice(0, PASTE_MAX_STEPS), dropped };
}

/**
 * The steps in a box that asks for one on each line. Text without a blank
 * line, a heading or an indented line was typed that way, so every line
 * counts, numbered or not; anything else is a paste and read as one.
 */
export function parseTypedList(value) {
  const source = String(value ?? "").slice(0, PASTE_MAX_LENGTH).replace(/\r\n?/g, "\n").trim();
  const lines = source.split("\n");
  if (lines.length < PASTE_MIN_STEPS || lines.some((line) => !line.trim() || indentOf(line) > 0 || HEADING.test(line) || line.includes("|"))) return parsePastedPlan(source);
  const kept = lines.filter((line, index) => !CHATTER.test(stripInline(line)) && !(index === 0 && kindOf(line.trim()) === "text" && /[:：]\s*$/u.test(line)));
  const steps = unique(kept.map(cleanStep).filter((step) => step.length >= 2));
  if (steps.length < PASTE_MIN_STEPS) return parsePastedPlan(source);
  return { title: "", steps: steps.slice(0, PASTE_MAX_STEPS), dropped: Math.max(0, steps.length - PASTE_MAX_STEPS) };
}

/**
 * What a pasted list calls itself, or "". ChatGPT's own checklist is copied
 * with its name alone on the first line and a box before every step.
 */
export function pastedName(value) {
  const named = parsePastedPlan(value)?.title;
  if (named) return named;
  const [first, second] = String(value ?? "").slice(0, PASTE_MAX_LENGTH).split(/\r\n?|\n/).map((line) => line.trim()).filter(Boolean);
  if (!first || !second || kindOf(first) !== "text" || kindOf(second) !== "item" || /[.!?؟,،]$/u.test(first) || !looksLikeTitle({ trimmed: first })) return "";
  const name = cleanStep(first);
  return name.split(" ").length <= 10 ? name : "";
}

/**
 * A decoded plan checked again on the way in: the same limits as the parser,
 * so a link written by hand cannot carry more than a paste could.
 */
export function sanitisePlan(value) {
  if (!value || typeof value !== "object") return null;
  const title = typeof value.title === "string" ? clip(stripInline(value.title), PASTE_TITLE_MAX_LENGTH) : "";
  const steps = Array.isArray(value.steps) ? unique(value.steps.filter((step) => typeof step === "string").map(cleanStep).filter((step) => step.length >= 2)) : [];
  if (steps.length < PASTE_MIN_STEPS) return null;
  return { title, steps: steps.slice(0, PASTE_MAX_STEPS), dropped: 0 };
}

/**
 * A sample a visitor can try with one press, per language: a plan the way an
 * assistant writes one, chatter included, so the press shows what is kept.
 */
export const PASTE_EXAMPLES = {
  en: `Sure! Here is a plan to open a small coffee shop:

1. **Write a one-page budget** with rent, equipment and three months of costs
2. Check which permits your city requires
3. Shortlist three locations and visit each at rush hour
4. Get quotes from two equipment suppliers
5. Hire and train two baristas
6. Run a soft opening for friends and neighbours

Let me know if you'd like a timeline for each step!`,
  ar: `بالتأكيد! إليك خطة لافتتاح مقهى صغير:

1. **اكتب ميزانية من صفحة واحدة** تشمل الإيجار والمعدات وتكاليف ثلاثة أشهر
2. تحقق من التصاريح التي تطلبها بلديتك
3. اختر ثلاثة مواقع وزر كلاً منها وقت الذروة
4. اطلب عروض أسعار من موردَين للمعدات
5. وظّف اثنين من الباريستا ودرّبهما
6. افتتح افتتاحاً تجريبياً للأصدقاء والجيران

هل تريد جدولاً زمنياً لكل خطوة؟`,
  es: `¡Claro! Aquí tienes un plan para abrir una pequeña cafetería:

1. **Haz un presupuesto de una página** con alquiler, equipos y tres meses de gastos
2. Comprueba qué permisos exige tu ayuntamiento
3. Elige tres locales y visita cada uno en hora punta
4. Pide presupuestos a dos proveedores de equipos
5. Contrata y forma a dos baristas
6. Haz una apertura de prueba para amigos y vecinos

¿Quieres un calendario para cada paso?`,
  fr: `Bien sûr ! Voici un plan pour ouvrir un petit café :

1. **Écrire un budget d'une page** avec le loyer, l'équipement et trois mois de charges
2. Vérifier les autorisations demandées par la mairie
3. Choisir trois locaux et visiter chacun à l'heure de pointe
4. Demander des devis à deux fournisseurs d'équipement
5. Recruter et former deux baristas
6. Faire une ouverture test pour les amis et les voisins

Voulez-vous un calendrier pour chaque étape ?`,
  de: `Gerne! Hier ist ein Plan, um ein kleines Café zu eröffnen:

1. **Ein einseitiges Budget schreiben** mit Miete, Ausstattung und drei Monaten Kosten
2. Prüfen, welche Genehmigungen die Stadt verlangt
3. Drei Standorte auswählen und jeden zur Stoßzeit besuchen
4. Angebote von zwei Ausstattern einholen
5. Zwei Baristas einstellen und einarbeiten
6. Eine Probeeröffnung für Freunde und Nachbarn machen

Soll ich einen Zeitplan für jeden Schritt erstellen?`,
  nb: `Selvfølgelig! Her er en plan for å åpne en liten kafé:

1. **Skriv et budsjett på én side** med husleie, utstyr og tre måneders kostnader
2. Sjekk hvilke tillatelser kommunen krever
3. Velg tre lokaler og besøk hvert i rushtiden
4. Hent tilbud fra to utstyrsleverandører
5. Ansett og lær opp to baristaer
6. Ha en prøveåpning for venner og naboer

Vil du ha en tidsplan for hvert steg?`,
};

/** @deprecated kept for tests and links: the English sample. */
export const PASTE_EXAMPLE = PASTE_EXAMPLES.en;
