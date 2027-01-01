import type { MetadataRoute } from "next";
import { GUIDE_LANGUAGES, SITE_URL, guideAlternates, guideLocale, guidePath } from "../lib/guides";
import { missionTemplates } from "../lib/mission-templates";
import { COMPARE_PATH, compare } from "../lib/compare";
import { CHECKLIST_LANGUAGES, checklistAlternates, checklistPath, checklistsIn } from "../lib/checklists.mjs";
import { TASK_TRACKER_LANGUAGES, taskTrackerPath } from "../lib/task-tracker.mjs";
import { TOOL_COMPARISONS, toolComparisonPath } from "../lib/compare-tools.mjs";
import { PROMPTS_UPDATED, PROMPT_ROUTES } from "../lib/prompts.mjs";
import { BEST_DATES, BEST_ROUTES } from "../lib/best-lists.mjs";
import { SMILEFJES_DOWNLOADED, dataReportPath, dataReports } from "../lib/data-reports.mjs";
import { TOOK_LONGER_LANGUAGES, tookLongerPath } from "../lib/took-longer.mjs";
import { linkToolAlternates } from "../components/link-tool-page";
import { recipeButtonAlternates } from "../components/recipe-button-page";
import { sharedHomeAlternates } from "../components/shared-list-home-page";
import { todoMoveAlternates } from "../components/todo-move-page";
import { LINK_TOOL_LANGUAGES, LINK_TOOL_PATHS, RECIPE_BUTTON_LANGUAGES, linkToolPath, recipeButtonPath } from "../lib/link-tools.mjs";
import { READY_PAGES, READY_UPDATED, readyListPath } from "../lib/ready-lists.mjs";
import { SHARED_LANGUAGES, sharedHomePath } from "../lib/shared-list.mjs";
import { TODO_MOVE_LANGUAGES, todoMovePath } from "../lib/todo-move/index.mjs";
import { STORIES_CHECKED, STORY_ROUTES } from "../lib/data-stories.mjs";

// Public pages only. /app, /auth and /api are behind sign-in or are
// machinery; shared Mission links are unlisted on purpose and stay out.
// Each guide is listed once per language, with its hreflang alternates.
export default function sitemap(): MetadataRoute.Sitemap {
  const fixed = ["", "/features", "/try", "/extension", "/chatgpt-to-team-checklist", "/checklist-app-with-photo-proof", "/tidy-paste", "/copilot-to-pdf-word-excel", "/assign-trello-checklist-items", "/assign-planner-checklist-items", "/founding-teams", "/sop-generator", "/meeting-notes-to-action-items", "/work-completion-report", "/duty-rota-generator", "/raci-matrix-generator", "/month-end-close-calendar", "/excel-to-checklist", "/30-60-90-onboarding-plan", "/cost-of-missed-tasks-calculator", "/handover-template", "/tools", "/promises", "/promises/elon-time", "/promises/2027", "/data", "/deadlines", "/deadlines/leaderboard", "/resolutions", "/who-quits-first", "/ask", "/live-checklist", "/failed-health-inspection", "/shared-list", "/recipe-button", "/ready-lists", "/share-planner-plan-outside-organization", "/slap-the-quit", "/quit", "/pricing", "/templates", "/ai", "/integrations/zapier", "/integrations/zapier/api", "/privacy", "/terms"].map((path) => ({ url: `${SITE_URL}${path}` }));
  const indexes = GUIDE_LANGUAGES.map((lang) => ({
    url: `${SITE_URL}${guidePath(lang)}`,
    alternates: { languages: guideAlternates() },
  }));
  const guidePages = GUIDE_LANGUAGES.flatMap((lang) => guideLocale(lang).guides.map((guide) => ({
    url: `${SITE_URL}${guidePath(lang, guide.slug)}`,
    lastModified: guide.updated,
    alternates: { languages: guideAlternates(guide.slug) },
  })));
  const templatePages = missionTemplates.map((template) => ({ url: `${SITE_URL}/templates/${template.id}` }));
  const comparePages = [
    { url: `${SITE_URL}${toolComparisonPath()}` },
    { url: `${SITE_URL}${COMPARE_PATH}`, lastModified: compare.checked },
    ...TOOL_COMPARISONS.map((item) => ({ url: `${SITE_URL}${toolComparisonPath(item.slug)}`, lastModified: item.checked })),
  ];
  // Checklists are written per language, not translated; a checklist with a
  // counterpart in another language lists both as hreflang alternates.
  const absolute = (paths: Record<string, string> | null) =>
    paths ? { alternates: { languages: Object.fromEntries(Object.entries(paths).map(([code, path]) => [code, `${SITE_URL}${path}`])) } } : {};
  const checklistPages = CHECKLIST_LANGUAGES.flatMap((lang) => [
    { url: `${SITE_URL}${checklistPath(undefined, lang)}` },
    ...checklistsIn(lang).map((checklist) => ({ url: `${SITE_URL}${checklistPath(checklist.slug)}`, lastModified: checklist.updated, ...absolute(checklistAlternates(checklist)) })),
  ]);
  const trackerPages = TASK_TRACKER_LANGUAGES.map((lang) => ({ url: `${SITE_URL}${taskTrackerPath(lang)}` }));
  const promptPages = [
    ...PROMPT_ROUTES.map((path) => ({ url: `${SITE_URL}${path}`, lastModified: PROMPTS_UPDATED })),
    ...BEST_ROUTES.map((path) => ({ url: `${SITE_URL}${path}`, lastModified: BEST_DATES[path] })),
  ];
  const dataLanguages = Object.fromEntries(dataReports.map((report) => [report.lang, `${SITE_URL}${dataReportPath(report)}`]));
  const dataPages = dataReports.map((report) => ({ url: `${SITE_URL}${dataReportPath(report)}`, lastModified: SMILEFJES_DOWNLOADED, alternates: { languages: dataLanguages } }));
  const storyPages = STORY_ROUTES.map((path) => ({ url: `${SITE_URL}${path}`, lastModified: STORIES_CHECKED }));
  const gameLanguages = Object.fromEntries(TOOK_LONGER_LANGUAGES.map((lang) => [lang, `${SITE_URL}${tookLongerPath(lang)}`]));
  const gamePages = TOOK_LONGER_LANGUAGES.map((lang) => ({ url: `${SITE_URL}${tookLongerPath(lang)}`, alternates: { languages: gameLanguages } }));
  const movePages = TODO_MOVE_LANGUAGES.map((lang) => ({ url: `${SITE_URL}${todoMovePath(lang)}`, alternates: { languages: todoMoveAlternates() } }));
  const listPages = SHARED_LANGUAGES.map((lang) => ({ url: `${SITE_URL}${sharedHomePath(lang)}`, alternates: { languages: sharedHomeAlternates() } }));
  const linkPages = LINK_TOOL_PATHS.flatMap((path) => LINK_TOOL_LANGUAGES.map((lang) => ({ url: `${SITE_URL}${linkToolPath(path, lang)}`, alternates: { languages: linkToolAlternates(path) } })));
  const recipePages = RECIPE_BUTTON_LANGUAGES.map((lang) => ({ url: `${SITE_URL}${recipeButtonPath(lang)}`, alternates: { languages: recipeButtonAlternates() } }));
  const readyPages = READY_PAGES.map((list) => ({ url: `${SITE_URL}${readyListPath(list)}`, lastModified: READY_UPDATED }));
  return [...fixed, ...readyPages, ...listPages, ...linkPages, ...recipePages, ...movePages, ...gamePages, ...dataPages, ...storyPages, ...promptPages, ...comparePages, ...indexes, ...guidePages, ...templatePages, ...checklistPages, ...trackerPages];
}
