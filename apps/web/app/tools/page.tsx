import type { Metadata } from "next";
import Link from "next/link";
import { LocalizedText } from "../../components/localized-text";
import { getTranslate } from "../../lib/i18n-server";
import { sharePicture } from "../../lib/share-cards";

// The hub of ZAVQERA's free tools: each works without an account and without AI.
const GROUPS = [
  { name: "One link, no account", tools: [
    { href: "/shared-list", name: "Shared grocery list", text: "Groceries, chores or a plan. Send one link, everyone adds and ticks, no account." },
    { href: "/ready-lists", name: "Ready lists", text: "Cleaning, chores, groceries, moving, packing: take your own copy and share it." },
    { href: "/live-checklist", name: "Shared checklist", text: "Write the steps, send one link. Everyone ticks, everyone sees it, no account." },
    { href: "/ask", name: "Send someone a task", text: "Write what you need, send one link and get the answer with proof." },
    { href: "/recipe-button", name: "Button for recipe sites", text: "Readers get your ingredients as a shopping list they can share." },
  ] },
  { name: "For teams and repeated work", tools: [
    { href: "/checklists", name: "Ready-made checklists", text: "Printable checklists for common jobs, downloadable for Excel." },
    { href: "/failed-health-inspection", name: "Fix list after a health inspection", text: "New York and Chicago: type the restaurant's name and get every violation as a to-do list." },
    { href: "/sop-generator", name: "SOP generator", text: "Paste how a job is done and get a clear step-by-step procedure." },
    { href: "/meeting-notes-to-action-items", name: "Meeting notes to action items", text: "Paste meeting notes and get each action with its owner and due date." },
    { href: "/duty-rota-generator", name: "Duty rota generator", text: "Tasks and people in, a fair rotating rota out." },
    { href: "/handover-template", name: "Handover template", text: "A guided shift or project handover, with open items carried forward." },
    { href: "/work-completion-report", name: "Work completion report", text: "List what was done, with proof, and share or print a clean report." },
    { href: "/raci-matrix-generator", name: "RACI matrix generator", text: "Set who is responsible and accountable, and spot gaps at once." },
    { href: "/month-end-close-calendar", name: "Month-end close calendar", text: "Every close step dated by working day, ready for your calendar." },
    { href: "/30-60-90-onboarding-plan", name: "30-60-90 day onboarding plan", text: "A start date in, a dated onboarding plan with owners out." },
    { href: "/cost-of-missed-tasks-calculator", name: "Cost of missed tasks calculator", text: "See what forgotten and late work costs per year, from your own numbers." },
  ] },
  { name: "Bring it from another app", tools: [
    { href: "/chatgpt-to-team-checklist", name: "ChatGPT plan to team checklist", text: "Paste a plan and get a checklist your team can tick, with one link." },
    { href: "/copilot-to-pdf-word-excel", name: "Copilot answer to PDF, Word or Excel", text: "Paste an answer and save it as a file, with its headings, lists and tables." },
    { href: "/tidy-paste", name: "Tidy Paste", text: "Paste an AI answer and copy it into Google Docs or Word without the ** and #." },
    { href: "/excel-to-checklist", name: "Excel to checklist", text: "Paste rows from a spreadsheet and get a checklist with owners and dates." },
    { href: "/microsoft-to-do-shared-list", name: "Moving from Microsoft To Do", text: "Paste a shared To Do list and get everyone back on it with one link." },
    { href: "/share-planner-plan-outside-organization", name: "Planner for outsiders", text: "Give a customer or contractor their Planner tasks with one link, no guest account." },
    { href: "/assign-planner-checklist-items", name: "Planner checklist owners", text: "Four ways to give a Microsoft Planner checklist item an owner and a due date." },
    { href: "/assign-trello-checklist-items", name: "Trello checklist owners", text: "Three free ways to give a Trello checklist item an owner and a due date." },
  ] },
  { name: "New Year and games", tools: [
    { href: "/quit", name: "The Daily Quit", text: "Ask ChatGPT for the newspaper front page from the day you quit your New Year's resolution." },
    { href: "/resolutions", name: "Resolution Receipts 2027", text: "Your New Year's resolution in, 12 monthly check-ins with proof and a receipt to share out." },
    { href: "/who-quits-first", name: "Who quits first?", text: "One thing to do every day, a room of people trying too. Miss three days and you are out." },
    { href: "/slap-the-quit", name: "Slap the Quit", text: "Eight New Year's resolutions, one sneaky hand. Slap it away and see which date you reach." },
    { href: "/took-longer", name: "Took Longer, the daily game", text: "Which took longer? Seven pairs a day, ten seconds each, every answer with its sources." },
  ] },
] as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  const title = t("Free tools for checklists, handovers and team work · Zavqera");
  const description = t("Free tools that work without an account: a shared shopping list, a shared checklist, SOP generator, duty rota, handover template and more.");
  return { title, description, alternates: { canonical: "/tools" }, openGraph: { title, description, type: "website", images: sharePicture("/tools") }, twitter: { card: "summary_large_image" } };
}

export default async function ToolsPage() {
  await getTranslate();
  return <div className="container extension-page">
    <section className="try-hero extension-hero work-report-hero">
      <p className="eyebrow"><LocalizedText en="Free tools" /></p>
      <h1><LocalizedText en="Free tools that get work done, not just listed." /></h1>
      <p className="landing-lede"><LocalizedText en="Each tool works in your browser, without an account. When you want the steps ticked off with proof, open the result in ZAVQERA." /></p>
    </section>
    {GROUPS.map((group, index) => <section key={group.name} className="tools-group" aria-labelledby={`tools-${index}`}>
      <h2 id={`tools-${index}`}><LocalizedText en={group.name} /></h2>
      <div className="tools-grid">
        {group.tools.map((tool) => <Link key={tool.href} className="card tools-card" href={tool.href}>
          <h3><LocalizedText en={tool.name} /></h3>
          <p><LocalizedText en={tool.text} /></p>
          <span className="tools-open"><LocalizedText en="Open" /> <span aria-hidden="true">→</span></span>
        </Link>)}
      </div>
    </section>)}
  </div>;
}
