// Public pages kept ready at the edge of the network, for signed-out visitors.
//
// Every page is rendered per request, because the header follows the session
// and the words follow the reader's language. Half of the browser visits on
// 22 Dec 2026 waited 0.9 seconds or more for a page that is the same for
// everyone. Netlify may now keep the finished page, under these rules:
//
// 1. Only the paths listed here. Anything not listed is rendered each time, so
//    a new page is private until someone adds it. Nothing under /app or /auth,
//    no shared Mission, proof, invitation or step link is ever listed.
// 2. Never for a request that carries a session cookie. The rule that allows
//    keeping the page is skipped, and the cookie is part of the key, so a
//    signed-in person is not given the signed-out page either.
// 3. One copy per language: what the reader chose (the language cookie), and
//    otherwise which of our six languages their browser asks for first. A page
//    is kept only when that is beyond doubt: the browser names one of the six
//    first, or names none at all, which is English. Anything else is rendered.
// 4. Only the query parameters a page reads on the server are part of the key.
//    A visitor from Facebook brings a fbclid nobody else has, and would
//    otherwise never get the ready copy. The address is written inside the
//    page, though, so a page asked for with such a parameter may be answered
//    from the store but is never put in it. A plan or a goal in the address of
//    /try is neither.
//
// A new deploy empties the store, so a page cannot outlive its own code.

import { LINK_TOOL_LANGUAGES, RECIPE_BUTTON_LANGUAGES } from "./link-tools.mjs";
import { SHARED_LANGUAGES } from "./shared-list.mjs";
import { TODO_MOVE_LANGUAGES } from "./todo-move/index.mjs";

export const LANGUAGE_COOKIE_NAME = "zavqera-language";

const DAY = 86_400;
/**
 * Words that change only with a deploy. After an hour the next visitor still
 * gets the page at once while a new copy is made behind it, so a page that was
 * kept while something was wrong repairs itself.
 */
const CONTENT = { fresh: 3600, stale: 30 * DAY };
/** Pages that count days ("12 days late"). */
const COUNTS_DAYS = { fresh: 1800, stale: 1800 };
/** Pages with a live total from the database. */
const LIVE_TOTAL = { fresh: 60, stale: 300 };

// Norwegian browsers say nb, no or nn, and all three read Bokmål here, as in
// lib/language-preference.mjs.
const LANGUAGE_GROUPS = "en|nb+no+nn|ar|es|fr|de";
/** An Accept-Language whose first choice is one of ours, stated without a weight. */
const FIRST_CHOICE_IS_OURS = "(?:en|nb|no|nn|ar|es|fr|de)(?:-[A-Za-z0-9]+)*(?:\\s*,.*)?";
/** One that names none of the five besides English: Swedish or Chinese readers get English. */
const NONE_BUT_ENGLISH = "(?!.*(?<![A-Za-z])(?:[nN][bBoOnN]|[aA][rR]|[eE][sS]|[fF][rR]|[dD][eE])(?![A-Za-z])).*";
const CERTAIN_LANGUAGE = `(?:${FIRST_CHOICE_IS_OURS}|${NONE_BUT_ENGLISH})`;

/** Parameters that say where a visitor came from, or that only the browser reads. */
const NOT_STORED_WITH = [
  "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid", "msclkid", "ttclid", "twclid", "li_fat_id",
  "igsh", "igshid", "mc_cid", "mc_eid", "ref",
  "f", "repo", "since", "plan", "goal",
];

const OTHER_LANGUAGES = "ar|es|fr|de|nb";

const CONTENT_PATHS = [
  "/", "/features", "/pricing", "/ai", "/extension", "/chatgpt-to-team-checklist", "/checklist-app-with-photo-proof", "/tidy-paste", "/copilot-to-pdf-word-excel", "/assign-trello-checklist-items", "/assign-planner-checklist-items", "/microsoft-to-do-shared-list", "/share-planner-plan-outside-organization", "/founding-teams", "/ask", "/live-checklist", "/failed-health-inspection", "/recipe-button", "/ready-lists", "/ready-lists/:slug", "/tools", "/privacy", "/terms", "/integrations/zapier", "/integrations/zapier/api",
  "/sop-generator", "/meeting-notes-to-action-items", "/work-completion-report", "/duty-rota-generator", "/raci-matrix-generator",
  "/month-end-close-calendar", "/excel-to-checklist", "/30-60-90-onboarding-plan", "/cost-of-missed-tasks-calculator", "/handover-template",
  "/data", "/deadlines", "/deadlines/leaderboard", "/took-longer", "/slap-the-quit", "/quit", "/quit/:slug",
  "/guides/:slug?", "/checklists/:slug?", "/templates/:slug?", "/compare/:slug?", "/prompts/:slug?", "/best/:slug", "/data/:slug",
  `/:lang(${OTHER_LANGUAGES})/:section(guides|checklists|prompts)/:slug?`,
  `/:lang(${OTHER_LANGUAGES})/:section(best|data)/:slug`,
  `/:lang(${OTHER_LANGUAGES})/:page(employee-task-tracker|took-longer)`,
  `/:lang(${TODO_MOVE_LANGUAGES.slice(1).join("|")})/microsoft-to-do-shared-list`,
  `/:lang(${SHARED_LANGUAGES.join("|")})/shared-list`,
  `/:lang(${LINK_TOOL_LANGUAGES.join("|")})/:page(live-checklist|ask)`,
  `/:lang(${RECIPE_BUTTON_LANGUAGES.join("|")})/recipe-button`,
];

/** path pattern → how long, and the query parameters the page reads on the server. */
export const PUBLIC_PAGES = [
  ...CONTENT_PATHS.map((source) => ({ source, life: CONTENT, reads: [] })),
  { source: "/resolutions", life: CONTENT, reads: ["k"] },
  { source: "/promises/2027", life: CONTENT, reads: ["c"] },
  { source: "/try", life: CONTENT, reads: ["goal", "plan", "lang", "pasted", "cut", "from", "link"] },
  { source: "/promises", life: COUNTS_DAYS, reads: [] },
  { source: "/promises/elon-time", life: COUNTS_DAYS, reads: [] },
  { source: "/who-quits-first", life: LIVE_TOTAL, reads: [] },
];

/**
 * The cookies Supabase keeps a session in: one, or numbered parts when it is
 * long, and the first part is always there. Named after the project, the same
 * way the client library names them.
 */
export function sessionCookies(supabaseUrl) {
  let project;
  try {
    project = new URL(supabaseUrl).hostname.split(".")[0];
  } catch {
    return null;
  }
  const name = `sb-${project}-auth-token`;
  return [name, `${name}.0`];
}

/** The rules for next.config. None at all when the session cookie's name is unknown. */
export function publicCacheHeaders(supabaseUrl) {
  const session = sessionCookies(supabaseUrl);
  if (!session) return [];
  const signedOut = session.map((key) => ({ type: "cookie", key }));
  return PUBLIC_PAGES.flatMap(({ source, life, reads }) => {
    // _rsc is the router's own; naming it keeps every other parameter out.
    const vary = [
      `query=${["_rsc", ...reads].join("|")}`,
      `language=${LANGUAGE_GROUPS}`,
      `cookie=${[LANGUAGE_COOKIE_NAME, ...session].join("|")}`,
    ].join(",");
    const missing = [...signedOut, ...NOT_STORED_WITH.map((key) => ({ type: "query", key }))];
    const headers = [
      { key: "Netlify-CDN-Cache-Control", value: `public, durable, s-maxage=${life.fresh}, stale-while-revalidate=${life.stale}` },
      // The browser asks each time, but may show the page at once on Back.
      { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
    ];
    return [
      // On every answer from the address, kept or not: Netlify uses the key it
      // saw first, so it must never differ between two answers.
      { source, headers: [{ key: "Netlify-Vary", value: vary }] },
      { source, has: [{ type: "header", key: "accept-language", value: CERTAIN_LANGUAGE }], missing, headers },
      { source, missing: [...missing, { type: "header", key: "accept-language" }], headers },
    ];
  });
}
