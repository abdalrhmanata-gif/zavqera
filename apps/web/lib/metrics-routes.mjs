import { BEST_ROUTES } from "./best-lists.mjs";
import { PROMPT_ROUTES } from "./prompts.mjs";
import { DATA_ROUTES } from "./data-reports.mjs";
import { PLANNER_SHARE_PATH } from "./planner-share.mjs";
import { LINK_TOOL_LANGUAGES, LINK_TOOL_PATHS, RECIPE_BUTTON_LANGUAGES, linkToolPath, recipeButtonPath } from "./link-tools.mjs";
import { SHARED_LANGUAGES, sharedHomePath } from "./shared-list.mjs";
import { TODO_MOVE_LANGUAGES, todoMovePath } from "./todo-move/index.mjs";
import { READY_PAGES, READY_PATH, readyListPath } from "./ready-lists.mjs";
import { STORY_ROUTES } from "./data-stories.mjs";
// The set of pages worth counting, and nothing else.
//
// Normalising here rather than storing whatever a caller sends is what keeps
// the table bounded: a mission id in the path would otherwise create a new row
// per mission per day, and an untrusted caller could invent rows at will.
// Anything unrecognised is counted as "other", so the totals still add up.

// The pages search engines send people to were missing from this list, so
// every guide and template view was dropped as "other" and the counter could
// not say whether the guides brought anyone. They are listed by name, like
// everything else here: a slug a caller invents is still "other".
// test/goal-plan.test.mjs keeps these two lists equal to the real ones.
export const GUIDE_SLUGS = [
  "how-to-start-a-business",
  "how-to-start-an-llc",
  "how-to-get-an-ein",
  "how-to-write-a-business-plan",
  "how-to-open-a-business-bank-account",
  "moving-to-germany-checklist",
  "moving-to-the-uk-checklist",
];
export const TEMPLATE_IDS = [
  "business-opportunity-scan",
  "launch-plan",
  "research-decision",
  "weekly-operations",
  "settle-new-country",
  "find-a-job",
  "organise-an-event",
];
// test/checklists.test.mjs keeps this list equal to lib/checklists.mjs.
export const CHECKLIST_SLUGS = [
  "employee-onboarding-checklist",
  "employee-offboarding-checklist",
  "client-onboarding-checklist",
  "month-end-close-checklist",
  "project-handoff-checklist",
  "website-launch-checklist",
  "vendor-onboarding-checklist",
  "move-in-move-out-inspection-checklist",
  "quarterly-access-review-checklist",
  "restaurant-opening-closing-checklist",
  "kitchen-cleaning-schedule",
  "short-stay-turnover-cleaning-checklist",
];
// Checklists written in other languages, at /<lang>/checklists/<slug>.
// test/checklists-intl.test.mjs keeps these equal to the language files.
export const CHECKLIST_SLUGS_BY_LANG = {
  ar: ["employee-clearance-checklist", "rental-unit-handover-checklist", "cafe-restaurant-daily-checklist", "daily-cleaning-schedule", "holiday-home-cleaning-checklist"],
  es: ["checklist-apertura-cierre-restaurante", "plan-de-limpieza-cocina-banos", "checklist-limpieza-apartamento-turistico"],
  fr: ["checklist-ouverture-fermeture-restaurant", "plan-de-nettoyage-cuisine-sanitaires", "checklist-menage-location-saisonniere"],
  de: ["checkliste-oeffnen-schliessen-restaurant", "reinigungsplan-kueche-sanitaer", "checkliste-reinigung-ferienwohnung"],
  nb: ["sjekkliste-apning-stenging-restaurant", "renholdsplan-kjokken-toalett", "sjekkliste-vask-utleiebolig", "internkontroll-hms-sjekkliste", "ik-mat-sjekkliste-smilefjes", "sjekkliste-kjop-av-renhold", "kvalitetskontroll-renhold-med-bilder"],
};
export const CHECKLIST_SLUGS_AR = CHECKLIST_SLUGS_BY_LANG.ar;
const GUIDE_PREFIXES = ["", "/es", "/ar", "/fr", "/de", "/nb"];

export const COUNTED_ROUTES = [
  "/",
  "/try",
  // A plan shown on /try: from a typed goal, or from a pasted plan.
  "/try/goal",
  "/try/pasted",
  // Opened by the browser extension's button: one count per answer sent here.
  "/try/import",
  // A plan opened from a link someone shared (?from=share).
  "/try/shared",
  // A plan opened from a link ChatGPT, Claude or another assistant made, when
  // the link carries the plan itself. Short links are "/live-checklist/opened".
  "/try/assistant",
  // A client opened a proof report (/proof/<token>; the token is never stored).
  "/proof/opened",
  "/extension",
  // The free cleaner, and a clean version copied from it.
  "/tidy-paste",
  "/tidy-paste/copied",
  // A Copilot answer pasted, and a file saved from it.
  "/copilot-to-pdf-word-excel",
  "/copilot-to-pdf-word-excel/saved",
  // The button for recipe sites: the line for a whole site, or one button.
  "/recipe-button",
  "/recipe-button/site",
  "/recipe-button/one",
  // Lists to take: the page with all of them, and those with a page of their own.
  READY_PATH,
  ...READY_PAGES.map(readyListPath),
  // The answer for Trello's free plan, with the Power-Up.
  "/chatgpt-to-team-checklist",
  "/checklist-app-with-photo-proof",
  "/assign-trello-checklist-items",
  "/assign-planner-checklist-items",
  ...PROMPT_ROUTES,
  ...BEST_ROUTES,
  "/pricing",
  "/features",
  "/templates",
  ...TEMPLATE_IDS.map((id) => `/templates/${id}`),
  ...GUIDE_PREFIXES.flatMap((prefix) => [`${prefix}/guides`, ...GUIDE_SLUGS.map((slug) => `${prefix}/guides/${slug}`)]),
  "/checklists",
  ...CHECKLIST_SLUGS.map((slug) => `/checklists/${slug}`),
  ...Object.entries(CHECKLIST_SLUGS_BY_LANG).flatMap(([lang, slugs]) => [`/${lang}/checklists`, ...slugs.map((slug) => `/${lang}/checklists/${slug}`)]),
  "/ar/employee-task-tracker",
  "/compare/zavqera-vs-chatgpt-claude-gemini",
  "/data",
  ...DATA_ROUTES,
  ...STORY_ROUTES,
  "/promises",
  "/promises/elon-time",
  "/deadlines",
  "/deadlines/leaderboard",
  "/resolutions",
  // The way from the New Year pages to our plugin in ChatGPT.
  "/resolutions/chatgpt",
  "/promises/2027",
  "/resolutions/r",
  // The daily game: opened, seven pairs finished, score shared.
  "/took-longer",
  "/ar/took-longer",
  "/took-longer/finished",
  "/took-longer/shared",
  // The resolution game: opened, joined a room, said "I did it", shared. A
  // room's own address is never counted: its code is what keeps it private.
  "/who-quits-first",
  "/who-quits-first/joined",
  "/who-quits-first/tapped",
  "/who-quits-first/shared",
  // One request, one link: opened, link made, answered, and "Ask someone"
  // pressed by somebody who had just answered. A request's own address is
  // never counted: its code is what keeps it private.
  "/ask",
  "/ask/made",
  "/ask/answered",
  "/ask/told",
  "/ask/turn",
  "/ask/gmail",
  "/ask/chatgpt",
  // The live checklist: its own page, a list opened by its link, made, and
  // the first tick of a visit. A list's own address is never counted: its code
  // is what keeps it private.
  "/live-checklist",
  "/live-checklist/opened",
  "/live-checklist/made",
  "/live-checklist/ticked",
  // The fix list after a health inspection: opened, a restaurant looked up, a
  // list made. Never which restaurant.
  "/failed-health-inspection",
  "/failed-health-inspection/looked",
  "/failed-health-inspection/made",
  // The shared list: where it is made, a list opened by its link, made, and
  // the first change of a visit. A list's own address is never counted.
  "/shared-list",
  "/shared-list/opened",
  "/shared-list/filled",
  "/shared-list/chatgpt",
  "/live-checklist/chatgpt",
  // The filled-in list came from a card in Trello (Checklist Proof).
  "/shared-list/trello",
  "/shared-list/made",
  "/shared-list/used",
  // The first change by somebody who came by a link and did not make the list.
  // Whoever has an assistant make a list opens it by a link too: that one says
  // utm.chatgpt and the like.
  "/shared-list/joined",
  // Everything is ticked: the list opened again, or a list of one's own.
  "/shared-list/again",
  "/shared-list/own",
  // A copy that nobody can change: its link made, opened, and taken as a list of one's own.
  "/shared-list/copy-made",
  "/shared-list/copy-opened",
  "/shared-list/copy-taken",
  ...SHARED_LANGUAGES.map(sharedHomePath),
  ...LINK_TOOL_PATHS.flatMap((path) => LINK_TOOL_LANGUAGES.map((lang) => linkToolPath(path, lang))),
  ...RECIPE_BUTTON_LANGUAGES.map(recipeButtonPath),
  PLANNER_SHARE_PATH,
  ...TODO_MOVE_LANGUAGES.map(todoMovePath),
  // The hand game: opened, one round finished, date shared.
  "/slap-the-quit",
  "/slap-the-quit/finished",
  "/slap-the-quit/shared",
  // The Daily Quit: opened, a friend's date opened (whichever it is), ChatGPT
  // opened with the request, the request copied, a date sent.
  "/quit",
  "/quit/date",
  "/quit/chatgpt",
  "/quit/copied",
  "/quit/shared",
  "/integrations/zapier",
  "/integrations/zapier/api",
  "/privacy",
  "/terms",
  "/auth/sign-in",
  "/auth/sign-up",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/app",
  "/app/start",
  "/app/business",
  "/app/opportunities",
  "/app/notifications",
  "/app/lists",
  "/app/missions/new",
];

/** A mission detail page is one page, however many missions exist. */
const MISSION_DETAIL = "/app/missions/[id]";

export function normaliseRoute(pathname) {
  const path = String(pathname ?? "").split("?")[0].split("#")[0];
  const trimmed = path.length > 1 ? path.replace(/\/+$/, "") : path;
  if (COUNTED_ROUTES.includes(trimmed)) return trimmed;
  if (/^\/app\/missions\/[^/]+$/.test(trimmed)) return MISSION_DETAIL;
  if (/^\/quit\/\d\d-\d\d$/.test(trimmed)) return "/quit/date";
  return "other";
}

/** The site that linked here, reduced to a host. Never a full URL with a query. */
export function normaliseReferrer(referrer, selfHost) {
  if (!referrer) return "direct";
  let host;
  try {
    host = new URL(referrer).hostname.toLowerCase();
  } catch {
    return "direct";
  }
  if (!host) return "direct";
  if (selfHost && host === String(selfHost).toLowerCase()) return "internal";
  return host.length > 100 ? "direct" : host;
}

/**
 * The names our own links carry in ?utm_source=, plus the ones other services
 * add by themselves. Apps such as Pinterest and YouTube often send no
 * referrer, so without this their visits look "direct". Only names listed
 * here are ever stored: anything else a link carries is ignored, so a caller
 * cannot invent rows or put a word about a person into the table.
 */
export const LINK_SOURCES = [
  "answer-file", "ask-addon", "assistant-link", "chatgpt", "checklist-proof", "chrome", "claude", "copilot", "devto", "dlecentral", "dles-gg", "done-link", "edge", "email", "etsy", "extension", "extension-file",
  "facebook", "film-clean", "film-pack", "gemini", "github", "google", "grok", "hackernews", "instagram", "linkedin", "mcp", "medium", "meta-ai", "mistral", "newsletter",
  "notion", "peerlist", "perplexity", "pinterest", "poe", "producthunt", "proof-report", "quits", "recipe-button", "reddit", "resolutions-plugin", "shared-checklist", "skill",
  "sheet", "slap-the-quit", "tidy-paste", "tiktok", "todo-mover", "took-longer", "wordpress", "x", "youtube", "zapier",
];

/** "Proof_Report" → "utm.proof-report"; "chatgpt.com" → "utm.chatgpt"; unknown → null. */
export function normaliseLinkSource(value) {
  if (typeof value !== "string" || value.length > 60) return null;
  const name = value.trim().toLowerCase().replace(/^www\./, "").replace(/\.(com|ai|io|co)$/, "").replace(/_/g, "-");
  return LINK_SOURCES.includes(name) ? `utm.${name}` : null;
}

// Crawlers that run scripts open a page exactly like a person does. On
// 21 December 2026 Meta's crawler was 266 of the 326 opens reported that day.
// "Claude/" and "Electron/" are desktop apps' built-in browsers, which is how
// this site is tested. Cubot is a phone brand.
const AUTOMATED = /(?<!cu)bot(?![a-z])|crawl|spider|slurp|indexer|externalhit|externalagent|externalfetcher|headless|lighthouse|pagespeed|phantomjs|puppeteer|playwright|selenium|preview|prober|scanner|monitor|uptime|\bclaude|electron\/|^(curl|wget|python|node|go-http|java|okhttp|axios|zapier)/i;

/** Whether a browser name belongs to a program rather than a person. */
export function isAutomatedVisit(browserName) {
  const name = typeof browserName === "string" ? browserName.trim() : "";
  return !name || AUTOMATED.test(name);
}
