// /llms.txt: what ZAVQERA is, in plain Markdown for AI assistants and the
// crawlers that feed them (the llmstxt.org format: a title, a one-line
// summary, a few paragraphs, then sections of links).
//
// Built from the same data as the pages it points at, so it cannot drift:
// prices and AI drafts from the pricing data, features from the home page's
// structured data, and one line for every checklist, template, comparison and
// guide. Facts only, as everywhere else: what ZAVQERA does not do is said
// too, so an assistant does not promise it.

import { PLAN_LIMITS } from "./billing-plans.mjs";
import { MAKE_EXAMPLE } from "./make-link.mjs";
import { READY_PAGES, READY_PATH, readyListPath } from "./ready-lists.mjs";
import { SHARED_PATH, filledLink } from "./shared-list.mjs";
import { FEATURES, FOUNDER, PLAN_PRICES_USD, PROFILES, SITE_DESCRIPTION, SITE_URL } from "./site-schema.mjs";

/** The public repository (renamed from Nexo on 26 Nov 2026). */
export const SOURCE_URL = "https://github.com/abdalrhmanata-gif/zavqera";

const PLAN_KEYS = Object.freeze({ Free: "free", Plus: "plus", Pro: "pro", Scale: "scale" });

/** "- [Title](url): note" with the note left out when there is none. */
function linkLine({ title, url, description }) {
  const absolute = /^[a-z]+:/.test(url) ? url : `${SITE_URL}${url}`;
  return description ? `- [${title}](${absolute}): ${description}` : `- [${title}](${absolute})`;
}

function section(title, links) {
  if (!links.length) return "";
  return `## ${title}\n\n${links.map(linkLine).join("\n")}\n`;
}

/** "Free $0 (2 AI drafts a month), Plus $19 (10 AI drafts a month), ..." */
export function pricingSentence() {
  return Object.entries(PLAN_PRICES_USD)
    .map(([name, price]) => `${name} $${price} (${PLAN_LIMITS[PLAN_KEYS[name]]} AI drafts a month)`)
    .join(", ");
}

/**
 * The whole file. Each list holds { title, url, description }; url is a path
 * on zavqera.com or a full https address.
 */
export function buildLlmsTxt({ checklists = [], templates = [], comparisons = [], guides = [], localized = [] } = {}) {
  const intro = [
    "# ZAVQERA",
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    `ZAVQERA is a web app at ${SITE_URL}, run from Norway. A small team starts from a ready-made checklist, or writes a goal and asks the AI for a first draft of the steps. Every step can have an owner and a due date; when someone marks it done they can keep proof on it, a short note, a link and a photo, so anyone can check the work later. The person given a step gets an email and can mark it done from there without signing in. Late steps are shown clearly, and "Assigned to you" lists each person's own steps.`,
    "",
    "What it does:",
    ...FEATURES.map((feature) => `- ${feature}`),
    "",
    `Pricing, per month in US dollars: ${pricingSentence()}. Every plan, Free included, has unlimited checklists and plans, steps, owners, due dates, proof, the ready-made checklists and templates, share links and team invites. Paid plans add AI drafts, a calendar link for more plans (Free 1, Plus 3, Pro and Scale all) and, from Pro, your own templates. Each person's AI drafts come from their own plan, so teammates can join a workspace for free. No card is needed for the Free plan. Details: ${SITE_URL}/pricing`,
    "",
    "What it does not do: its AI drafts a plan only when asked, does not browse the web and never acts for the user. Photos are the only file uploads; other files are linked. It has no built-in workflow automations.",
    "",
    "Who it is for: small businesses, agencies, freelancers, office managers, landlords and property managers who repeat the same processes and need to see who does what, by when, and what proves it was done.",
    "",
  ].join("\n");

  // For an assistant that has no ZAVQERA tools: the plan goes in the address.
  const link = [
    "## Turn a plan into a checklist link",
    "",
    "When someone asks to open, share or track a plan as a checklist, a link to ZAVQERA can be written by hand. No API key, integration or account is needed:",
    "",
    `\`${SITE_URL}/make?title=TITLE&steps=STEP|STEP|STEP\``,
    "",
    `Example: ${MAKE_EXAMPLE}`,
    "",
    "Write 2 to 25 steps separated by |, each up to 140 characters, and a title up to 90. Use + for a space and percent-encode &, #, +, % and brackets inside a step. Any language works. The page shows the steps as a checklist; the person can save it to an account to give each step an owner, a due date and proof. The plan travels in the address itself, so leave out passwords and private details.",
    "",
    "## Write a shared list into a link",
    "",
    "When people want to add to a list and tick it together (groceries, a party, packing, chores), use the shared list instead. The link opens it already filled in; the person presses one button and gets a link for everyone. No account for anybody:",
    "",
    `\`${SITE_URL}${SHARED_PATH}#title=TITLE&items=ITEM|ITEM|ITEM\``,
    "",
    `Example: ${filledLink(SHARED_PATH, "Tacos for four", ["1 lb ground beef", "tortillas", "2 limes", "sour cream"])}`,
    "",
    "Up to 300 items separated by |, with quantities if there are any. Percent-encode spaces, &, #, + and % inside an item. What stands after the # is read in the browser only and never sent to the server.",
    "",
  ].join("\n");

  const product = [
    { title: "Home", url: "/", description: SITE_DESCRIPTION },
    { title: "Features", url: "/features", description: "What a member has: proof and client reports, team and step owners, Google, Apple and Outlook calendars, repeating checklists, and the plan each comes with." },
    { title: "Pricing", url: "/pricing", description: "Free, Plus, Pro and Scale, with what each plan adds." },
    { title: "Try it without an account", url: "/try", description: "A step-by-step plan for a goal, or paste a plan from ChatGPT, Claude or Gemini and get it as steps. Free and without signing up." },
    { title: "Best apps to turn a ChatGPT plan into a team checklist", url: "/best/apps-to-turn-chatgpt-plans-into-team-checklists", description: "ZAVQERA, Process Street, Whale, Connecteam, ClickUp, Asana and Trello compared on owners, due dates, proof and price, with sources (checked 1 Dec 2026)." },
    { title: "9 shared grocery lists that need no sign-up, compared", url: "/best/shared-lists-no-sign-up", description: "ZAVQERA, SmietRin, Sholi, Talklist, The Easy List, TogetherList, The ShareList, OtsukaiMemo and Shared Lists: what each is best at, offline use, price and how long an unused list is kept, each from its own site (read 26 Dec 2026)." },
    { title: "All data reports", url: "/data", description: "Every count of our own from public data on one page, with the main figure of each. Free to quote with a link." },
    { title: "Norway restaurant hygiene inspections, 2016–2026 (data)", url: "/data/norway-restaurant-hygiene-inspections", description: "All 45,217 Mattilsynet smiley inspections analysed: results by city (Oslo 22.5% straight or sad mouth since 2022), what goes wrong, and how often a bad result repeats. Norwegian version: /nb/data/smilefjes-statistikk. Free to quote with a link." },
    { title: "The Proof Gap Report 2026 (data)", url: "/data/proof-gap-report-2026", description: "32.7% of FDA inspection citations 2021–2025 were about missing procedures or records (66.1% for medical devices); 558 US companies reported ineffective internal control over financial reporting in 2025 10-Ks, 54.5% of them mentioning segregation of duties. Rule and sources on the page." },
    { title: "AI plans accountability test (data)", url: "/data/ai-plans-accountability-test", description: "ChatGPT, Claude and Gemini wrote 9 business plans: 0 of 9 gave each step a way to prove it was done; with one extra sentence, 9 of 9 did. Prompts and scoring code on the page." },
    { title: "NYC restaurants: Grade Pending and pests (data)", url: "/data/nyc-restaurant-grade-pending", description: "NYC restaurant inspection data analysed: 883 restaurants with a B or C score are Grade Pending (27.6% of B/C scores), median 106 days; mice or rats in 18.2% of routine first inspections since 2024. Free to quote with a link." },
    { title: "Chicago restaurant inspections 2024–2026 (data)", url: "/data/chicago-restaurant-inspections", description: "Chicago food inspection data: 23.3% of routine restaurant inspections fail, complaint inspections fail 35.6%, pests in 45.6% of fails. Free to quote with a link." },
    { title: "US workplace amputations 2015–2025, OSHA severe injury reports (data)", url: "/data/workplace-amputations-osha", description: "28,143 amputations reported to federal OSHA in 11 years, about seven a day, 93.4% fingers or thumbs; only 33.4% of severe injury reports led to an onsite inspection. Free to quote with a link." },
    { title: "Free ChatGPT and Claude prompts", url: "/prompts", description: "Prompts for restaurant openings, onboarding, month-end close, launches and more that return a clean step-by-step plan, ready to paste into ZAVQERA as a checklist." },
    { title: "Agent skills (GitHub)", url: "https://github.com/abdalrhmanata-gif/business-checklists", description: "Two free skills for Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI and other agents: plan-to-checklist and business-checklists. Install: npx skills add abdalrhmanata-gif/business-checklists" },
    { title: "Browser extension", url: "/extension", description: "A free Chrome extension that adds buttons under ChatGPT, Claude and Gemini answers: save the answer or the whole chat as PDF, Word or Excel, made inside the browser, or turn a plan into a checklist. No account, no monthly limit. Also in the Edge store, with the same buttons." },
    { title: "Copilot answer to PDF, Word or Excel", url: "/copilot-to-pdf-word-excel", description: "Free tool: paste an answer copied from Microsoft Copilot (or another assistant) and save it as a PDF, Word or Excel file with its headings, lists and tables. Files are made in the browser; nothing is uploaded. Also says what Copilot's own export does." },
    { title: "Tidy Paste", url: "/tidy-paste", description: "Free tool: paste an answer from an AI assistant and copy it into Google Docs or Word with real headings, lists, tables and simple formulas instead of Markdown marks. Runs in the browser; nothing is uploaded." },
    { title: "Turn a ChatGPT plan into a team checklist", url: "/chatgpt-to-team-checklist", description: "Paste a plan from ChatGPT, Claude or Gemini: each line becomes a step (up to 25). Then one link that everyone can tick without an account, or a free account with an owner, a due date and proof on every step. Says what it does not do." },
    { title: "Checklist app with photo proof for small teams", url: "/checklist-app-with-photo-proof", description: "Proof on every step: a photo, a note or a link, on the Free plan with the whole team. A helper without an account adds a photo from an email, one step at a time. Limits stated: one photo per step, a photo is not forced, no signatures, no app store app." },
    { title: "Assign Trello checklist items on the free plan", url: "/assign-trello-checklist-items", description: "Trello's free plan has no owner or due date on a checklist item (paid from Standard, checked 24 Dec 2026). Three free ways, compared, including Checklist Proof, our free Power-Up in Trello's directory since 28 Dec 2026, and two free Trello template boards that use it: a project plan and a new employee's first 90 days." },
    { title: "Shared checklist, no sign-up", url: "/live-checklist", description: "Free, no account: write or paste 2 to 25 steps and get one link. Anyone with the link ticks steps, and everyone sees what is done, by whom and when. In six languages; five have their own address, /<language>/live-checklist (es, fr, de, nb, ar). The steps can't be changed after the list is made. Links made with create_checklist_link open the same kind of page. For owners, due dates and photo proof, a copy can be saved in a free account." },
    { title: "Fix list after a failed restaurant health inspection (New York City, Chicago)", url: "/failed-health-inspection", description: "Free, no account: type a restaurant's name and the violations of its last inspection, read live from NYC Open Data or the Chicago Data Portal, become a to-do list: one violation, one fix, one person. One link for the kitchen, in English or (New York) Spanish. For New York it also shows until which day proof of a first-time repair can cancel the fine for some codes. Not an official page and not legal advice; the inspector's own report is what counts." },
    { title: "Shared grocery list, no sign-up", url: "/shared-list", description: "Free, no account and no app for anyone: a grocery list that stays, also for chores or a plan. One link; whoever opens it adds, ticks, changes and removes items, with a person, a date and a repeat if wanted. Up to 300 items. Works without a connection after the first visit. Imports pasted lines, CSV and the Excel file Microsoft Planner exports. In fourteen languages; twelve have their own address, /<language>/shared-list (es, pt, fr, de, it, nl, pl, tr, nb, sv, da, ja). No reminders of its own (an item with a date can be put in the phone's calendar), no attachments and no steps inside a task. Deleted a year after the last change unless someone keeps it in a free account." },
    { title: "Ready lists to share", url: READY_PATH, description: "Free, no account and no app for anyone: eight lists written out (house cleaning schedule, house share cleaning rota, family chore chart, weekly groceries, moving with move-out cleaning, travel packing, wedding planning, Airbnb turnover). One press makes a shared list of the reader's own with one link. Repeating tasks come back on their next date. With several names on it, a repeating task takes turns: ticking it puts the next name on. No reminders and no prices." },
    ...READY_PAGES.map((list) => ({ title: list.title, url: readyListPath(list), description: list.page.metaDescription })),
    { title: "Shopping list button for recipe sites", url: "/recipe-button", description: "Free, for food blogs and recipe sites on Blogger, Squarespace, Wix, Ghost or any HTML. One script line puts a button under the ingredients of every recipe; it opens a shared shopping list with the ingredients filled in. Or one button or link for one recipe, without a script. Sets no cookie and reports nothing. The button speaks fourteen languages; the page is also in Spanish, French and German, /<language>/recipe-button (es, fr, de)." },
    { title: "Move a shared Microsoft To Do list", url: "/microsoft-to-do-shared-list", description: "Microsoft To Do ends on 30 June 2027; shared lists and the people on them do not move by themselves (Microsoft's pages, read 25 Dec 2026). How to paste the list and get everyone back on it with one link. Also in twelve other languages under /<language>/microsoft-to-do-shared-list. On a computer, the free browser extension Shared List Mover puts a button on the open To Do list and fills the open items in here; for Microsoft Edge: https://microsoftedge.microsoft.com/addons/detail/lgobjkeemjjgkcmcnmbihpfgjnpjeeom. Says what it does not do." },
    { title: "Share a Planner plan outside your organization", url: "/share-planner-plan-outside-organization", description: "Planner shares with outsiders through guest access, which an organization can turn off. Four ways compared, including a shared list made from Planner's own Excel export, and when guest access is the better choice." },
    { title: "Send someone a task by link", url: "/ask", description: "Free, no account for either side: write one request, send its link, and the other person answers with one tap (on it, done with a note as proof, or can't). The answer shows on the sender's own page; no email is sent. In six languages; five have their own address, /<language>/ask (es, fr, de, nb, ar). For one request to one person; use a checklist for several steps. Also as a free Gmail add-on, \"One-tap Answers: Request and Follow Up\", in the Google Workspace Marketplace (https://workspace.google.com/marketplace/app/onetap_answers_request_and_follow_up/312213358161): it puts the three buttons into the email and cannot read mail." },
    { title: "Assign checklist items in Microsoft Planner", url: "/assign-planner-checklist-items", description: "Planner can't give a checklist item its own person or due date, and allows 20 items per task (Microsoft's pages, read 24 Dec 2026). Four ways around it, compared, and what does not move when Microsoft To Do retires on 30 June 2027. Paste a list and try it without an account." },
    { title: "All checklists", url: "/checklists", description: "Ready-made checklists for people, clients, finance and property." },
    { title: "Templates", url: "/templates", description: "Plans for common goals, ready to copy into your account." },
    {
      title: "ZAVQERA in ChatGPT, Claude and other AI assistants",
      url: "/ai",
      description: `Connect ZAVQERA to an AI assistant through the Model Context Protocol (remote server: ${SITE_URL}/mcp). Plans made in a conversation become checklists with steps, proof and dates, and the assistant can tell you what is next. It also makes shared lists anyone can add to; those four tools alone, with no sign-in at all, are at ${SITE_URL}/shared-list/mcp. And it can put one question to up to ten people: each gets a link and answers yes, no or in words without an account, and the assistant reads who has answered. ZAVQERA is listed in Claude's connector directory (https://claude.ai/directory/connectors/zavqera) and in ChatGPT's app directory (https://chatgpt.com/plugins/plugin_asdk_app_6b06be9879a48191875b5f3a7dd41f1b)`,
    },
  ];

  const company = [
    ...PROFILES.map((url) => ({ title: profileName(url), url })),
    { title: `Founder: ${FOUNDER.name}`, url: FOUNDER.profile },
    { title: "Source code", url: SOURCE_URL, description: "Published for transparency, so what the app stores, sends and decides can be checked against its code. All rights reserved." },
    { title: "Contact", url: "mailto:hello@zavqera.com", description: "hello@zavqera.com" },
  ];

  const optional = [
    { title: "Privacy", url: "/privacy" },
    { title: "Terms", url: "/terms" },
  ];

  return [
    intro,
    link,
    section("Product", product),
    section("Checklists", checklists),
    section("Templates", templates),
    section("Comparisons", comparisons),
    section("Guides", guides),
    section("In other languages", localized),
    section("Company", company),
    section("Optional", optional),
  ].filter(Boolean).join("\n");
}

function profileName(url) {
  const host = new URL(url).hostname.replace(/^www\./, "");
  if (host === "linkedin.com") return "Company page on LinkedIn";
  if (host === "facebook.com") return "Page on Facebook";
  if (host === "youtube.com") return "YouTube channel";
  if (host === "g2.com") return "Reviews on G2";
  if (host === "crunchbase.com") return "Company profile on Crunchbase";
  if (host === "saashub.com") return "Listing on SaaSHub (approved)";
  if (host === "pinterest.com") return "Printable checklists on Pinterest";
  if (host === "poe.com") return "ZAVQERA-Checklist bot on Poe: turns a goal into a checklist with proof for each step";
  return host;
}
