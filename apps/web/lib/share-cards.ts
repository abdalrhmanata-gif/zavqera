import { TASK_TRACKER_AR, TASK_TRACKER_LANGUAGES, taskTrackerPath } from "./task-tracker.mjs";
import { CHECKLIST_LANGUAGES, checklistChrome, checklistLanguage, checklistPath, checklists, checklistsIn } from "./checklists.mjs";
import { GUIDE_LANGUAGES, SITE_URL, guideLocale, guidePath } from "./guides";
import { COMPARE_PATH, compare } from "./compare";
import { TOOL_COMPARISONS, toolComparisonPath } from "./compare-tools.mjs";
import { bestListPath, bestLists } from "./best-lists.mjs";
import { PROMPTS_PATH, PROMPT_LANGUAGES, promptChrome, promptPath, promptsIn } from "./prompts.mjs";
import { dataReportPath, dataReports } from "./data-reports.mjs";
import { dataStories } from "./data-stories.mjs";
import { missionTemplates } from "./mission-templates";
import { PROMISE_LABELS } from "./promises.mjs";
import { ELON_LABELS } from "./elon-time.mjs";
import { ASK_PATH } from "./ask.mjs";
import type { AppLanguage } from "./i18n-core";
import { LINK_TOOL_LANGUAGES, linkToolPath, recipeButtonPath } from "./link-tools.mjs";
import { LINK_TOOL_WORDS } from "./link-tool-words.mjs";
import { LIST_PATH } from "./live-list.mjs";
import { READY_PAGES, readyListPath } from "./ready-lists.mjs";
import { RECIPE_BUTTON_WORDS } from "./recipe-button-words.mjs";
import { LIST_WORDS_BY_LANG } from "./shared-list-words/index.mjs";
import type { ListLanguage } from "./shared-list-words/index.mjs";
import { SHARED_LANGUAGES, sharedHomePath } from "./shared-list.mjs";
import { TODO_MOVE_LANGUAGES, TODO_MOVE_WORDS, todoMovePath } from "./todo-move/index.mjs";
import { ZAPIER_API_DOCS } from "./zapier-api-docs.mjs";

// The picture each public page shows when its link is shared.
//
// On 22 Dec 2026, 163 of 169 public pages had none: a link pasted into
// WhatsApp, LinkedIn or X was a line of grey text. The words come from the
// page's own data, so a card cannot say something its page does not, and
// only these paths have one, so nobody can have the site draw their words.

export type ShareCard = { title: string; points: string[]; lang: string };

const card = (title: string, points: string[] = [], lang = "en"): ShareCard => ({ title, points, lang });

// Pages whose words live in the interface dictionary. English, because a feed
// reads a link once, without a visitor's language.
const FIXED: Record<string, ShareCard> = {
  "/features": card("Everything you need to know the work was done", ["Proof on every step", "Google, iPhone and Outlook calendars", "A report for your client"]),
  "/shared-list": card("A shared grocery list. One link, everyone's in.", ["Add, tick and change together", "Works without a connection too", "No app, no account"]),
  "/share-planner-plan-outside-organization": card("Share a Planner plan outside your organization", ["Four ways, side by side", "One needs no guest account"]),
  "/ready-lists": card("Ready lists to take and share", ["Cleaning, chores, groceries, moving, packing, wedding", "One link for everyone", "No app, no account"]),
  "/live-checklist": card(LINK_TOOL_WORDS.en.list.title, LINK_TOOL_WORDS.en.list.points),
  "/failed-health-inspection": card("Failed your health inspection? Here is your fix list.", ["Type the restaurant's name", "One violation, one fix, one person", "New York City and Chicago, free"]),
  "/tools": card("Free tools that get work done, not just listed", ["Shared lists and checklists", "Duty rota and SOP generator", "No account"]),
  "/data": card("Numbers you can quote", ["Restaurant inspections", "Workplace injuries", "Missed deadlines and AI plans"]),
  "/extension": card("Save any ChatGPT, Claude or Gemini answer as PDF, Word or Excel", ["Free browser extension"]),
  "/copilot-to-pdf-word-excel": card("Save a Copilot answer as PDF, Word or Excel", ["Paste it, press one button", "Free, nothing is uploaded"]),
  "/tidy-paste": card("Paste an AI answer. Get a clean document.", ["No more ** and # in Google Docs or Word", "Free, nothing is uploaded"]),
  "/chatgpt-to-team-checklist": card("Turn a ChatGPT plan into a team checklist", ["Paste the plan", "One link everyone can tick", "Free, no account"]),
  "/checklist-app-with-photo-proof": card("A checklist app with photo proof, for small teams", ["A photo, note or link on every step", "The whole team is free"]),
  "/assign-trello-checklist-items": card("Assign a Trello checklist item on the free plan", ["Three free ways", "What each one cannot do"]),
  "/assign-planner-checklist-items": card("Assign checklist items in Microsoft Planner", ["Four ways around it", "Moving from To Do: what stays behind"]),
  "/founding-teams": card("Three months of Pro, free, for the first small teams"),
  "/sop-generator": card("Free SOP generator", ["Paste how a job is done", "Get a clear step-by-step procedure"]),
  "/meeting-notes-to-action-items": card("Meeting notes to action items", ["Paste your notes", "Get each action with its owner and due date"]),
  "/work-completion-report": card("Work completion report", ["List what was done, with proof", "Share or print a clean report"]),
  "/duty-rota-generator": card("Free duty rota generator", ["Tasks and people in", "A fair rotating rota out"]),
  "/raci-matrix-generator": card("Free RACI matrix generator", ["Set who is responsible and accountable", "Spot gaps at once"]),
  "/month-end-close-calendar": card("Month-end close calendar", ["Every close step dated by working day", "Ready for your calendar"]),
  "/excel-to-checklist": card("Turn a spreadsheet into a checklist", ["Paste your rows", "Get steps with owners and dates"]),
  "/30-60-90-onboarding-plan": card("30-60-90 day onboarding plan", ["A start date in", "A dated plan with owners out"]),
  "/cost-of-missed-tasks-calculator": card("What do missed tasks cost you in a year?", ["Free calculator, with your own numbers"]),
  "/handover-template": card("Shift and project handover template", ["A guided handover", "Open items carried forward"]),
  "/promises": card(PROMISE_LABELS.title),
  "/promises/elon-time": card(ELON_LABELS.title),
  [ZAPIER_API_DOCS.path]: card(ZAPIER_API_DOCS.title),
  [toolComparisonPath()]: card("ZAVQERA next to other checklist tools", TOOL_COMPARISONS.map((item) => item.competitor)),
  [COMPARE_PATH]: card(compare.title),
};

const firstSteps = (steps: { heading: string }[]) => steps.slice(0, 3).map((step) => step.heading);

function buildCards(): Map<string, ShareCard> {
  const cards = new Map(Object.entries(FIXED));
  for (const lang of CHECKLIST_LANGUAGES) {
    cards.set(checklistPath(undefined, lang), card(checklistChrome(lang).indexTitle, checklistsIn(lang).slice(0, 3).map((item) => item.short), lang));
  }
  for (const item of [...checklists, ...CHECKLIST_LANGUAGES.filter((lang) => lang !== "en").flatMap((lang) => checklistsIn(lang))]) {
    cards.set(checklistPath(item.slug), card(item.title, firstSteps(item.steps), checklistLanguage(item)));
  }
  for (const lang of GUIDE_LANGUAGES) for (const guide of guideLocale(lang).guides) {
    cards.set(guidePath(lang, guide.slug), card(guide.title, firstSteps(guide.steps), lang));
  }
  for (const lang of PROMPT_LANGUAGES) {
    cards.set(promptPath(undefined, lang), card(promptChrome(lang).hubTitle, [], lang));
    for (const prompt of promptsIn(lang)) cards.set(promptPath(prompt.slug, lang), card(prompt.title, [], lang));
  }
  // The card's letters are Western European; Polish, Turkish and Japanese get the English one.
  const inLetters = (lang: string) => (["pl", "tr", "ja"].includes(lang) ? "en" : lang);
  for (const lang of SHARED_LANGUAGES) {
    const shown = inLetters(lang), W = LIST_WORDS_BY_LANG[shown as ListLanguage];
    cards.set(sharedHomePath(lang), card(W.title, [W.small], shown));
  }
  for (const lang of LINK_TOOL_LANGUAGES) {
    const { list, ask } = LINK_TOOL_WORDS[lang as AppLanguage];
    cards.set(linkToolPath(LIST_PATH, lang), card(list.title, list.points, lang));
    cards.set(linkToolPath(ASK_PATH, lang), card(ask.title, ask.points, lang));
  }
  for (const [lang, W] of Object.entries(RECIPE_BUTTON_WORDS)) cards.set(recipeButtonPath(lang), card(W.title, W.points, lang));
  for (const list of READY_PAGES) cards.set(readyListPath(list), card(list.page.title, ["Take your own copy", "One link for everyone", "No app, no account"]));
  for (const lang of TODO_MOVE_LANGUAGES) {
    const shown = inLetters(lang);
    cards.set(todoMovePath(lang), card(TODO_MOVE_WORDS[shown].title, [LIST_WORDS_BY_LANG[shown as ListLanguage].small], shown));
  }
  for (const item of TOOL_COMPARISONS) cards.set(toolComparisonPath(item.slug), card(item.title));
  for (const list of bestLists) cards.set(bestListPath(list.slug, list.lang), card(list.title, [], list.lang));
  for (const report of dataReports) cards.set(dataReportPath(report), card(report.title, [], report.lang));
  for (const story of dataStories) cards.set(`/data/${story.slug}`, card(story.title));
  for (const template of missionTemplates) cards.set(`/templates/${template.id}`, card(template.shareTitle ?? template.title, template.actions.slice(0, 3)));
  for (const lang of TASK_TRACKER_LANGUAGES) cards.set(taskTrackerPath(lang), card(TASK_TRACKER_AR.title, TASK_TRACKER_AR.how.slice(0, 3).map((item) => item.heading), lang));
  return cards;
}

let cards: Map<string, ShareCard> | null = null;
export function shareCards() {
  return cards ??= buildCards();
}

/**
 * The `images` of a page's Open Graph block. A path without a card gets the
 * home page's picture, so a new page is never shared without one.
 */
export function sharePicture(path: string) {
  const known = shareCards().get(path);
  return [{
    url: known ? `${SITE_URL}/og${path}` : `${SITE_URL}/opengraph-image`,
    width: 1200,
    height: 630,
    alt: known?.title ?? "ZAVQERA: Done. With proof.",
  }];
}
