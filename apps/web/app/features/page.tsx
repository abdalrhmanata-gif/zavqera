import type { Metadata } from "next";
import Link from "next/link";
import { LocalizedText } from "../../components/localized-text";
import { getTranslate } from "../../lib/i18n-server";
import { sharePicture } from "../../lib/share-cards";

// Everything a member has, explained to someone without an account. The
// header's Product menu opens these sections by their id, so an id here is a
// public address: do not rename one. Only what exists today is listed, with
// the plan it comes with (lib/billing-plans.mjs, lib/plan-dates.mjs,
// lib/repeats.mjs hold the numbers; test/features.test.mjs compares them).

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  const title = t("What ZAVQERA does: owners, proof, calendar and client reports");
  const description = t("Every step gets an owner, a due date and proof. See the team, calendar, repeating checklists and client reports, and which plan each one comes with.");
  return {
    title,
    description,
    alternates: { canonical: "/features" },
    openGraph: { title, description, type: "website", images: sharePicture("/features") },
    twitter: { card: "summary_large_image" },
  };
}

type Row = { text: string; note: string; state?: "late" | "open" };
type Feature = { id: string; title: string; text: string[]; plan: string; link?: { href: string; label: string }; rows: Row[] };

const EVERY_PLAN = "On every plan, Free too.";

const features: Feature[] = [
  {
    id: "proof",
    title: "Proof and client report",
    text: [
      "When a step is done, save a note, a link or a photo, so anyone can check the work later.",
      "When the work is done, send one link: each step, when it was done, and the photos. Your team's names stay private.",
    ],
    plan: EVERY_PLAN,
    rows: [{ text: "Get the contract signed", note: "Proof: a link" }, { text: "Send the deposit request", note: "Proof: a note" }, { text: "Get access to the accounts", note: "Waiting", state: "open" }],
  },
  {
    id: "team",
    title: "Team and step owners",
    text: [
      "Invite your team and give every step an owner and a due date.",
      "A cleaner or a contractor gets an email and marks the step done from their phone. No account needed.",
    ],
    plan: EVERY_PLAN,
    rows: [{ text: "Sara", note: "3 steps" }, { text: "Omar", note: "2 steps" }, { text: "Lina", note: "2 days late", state: "late" }],
  },
  {
    id: "calendar",
    title: "Your dates in Google, iPhone and Outlook calendars",
    text: [
      "Connect once. The dated steps of the checklists you choose appear in Google Calendar, in Apple Calendar on iPhone, iPad and Mac, or in Outlook. Change a date here and it changes there.",
      "Apple Calendar reminds you the day before. Google looks for changes about once a day.",
    ],
    plan: "Free holds 1 checklist, Plus 3, Pro and Scale every one.",
    rows: [{ text: "Google Calendar", note: "Connected|calendar" }, { text: "Apple Calendar", note: "Connected|calendar" }, { text: "Outlook", note: "Add", state: "open" }],
  },
  {
    id: "repeat",
    title: "Checklists that repeat",
    text: ["Set a checklist to repeat every day, week or month. When a new period starts, a fresh copy appears with the same steps and the same owners."],
    plan: "Free runs 1 repeating checklist, Plus 3, Pro and Scale up to 100.",
    rows: [{ text: "Opening and closing", note: "Every day" }, { text: "Cleaning schedule", note: "Every week" }, { text: "Month-end close", note: "Every month" }],
  },
  {
    id: "attention",
    title: "What needs your attention",
    text: ["One list of what is late, what is due and what waits for your answer. The bell in the menu counts it on every page."],
    plan: EVERY_PLAN,
    rows: [{ text: "Overdue", note: "2", state: "late" }, { text: "Due this week", note: "4" }, { text: "Needs your input", note: "1" }],
  },
  {
    id: "templates",
    title: "Ready checklists and your own templates",
    text: ["Start from a checklist that is already written, or save one of yours and run it again in one press."],
    plan: "Ready checklists are free. Your own templates come with Pro and Scale.",
    link: { href: "/checklists", label: "Browse the checklists" },
    rows: [{ text: "Client onboarding", note: "Ready" }, { text: "Month-end close", note: "Ready" }, { text: "Your own process", note: "Save it", state: "open" }],
  },
  {
    id: "assistants",
    title: "Works with ChatGPT and Claude",
    text: ["Connect once, then ask your assistant what is next, or tell it that a step is done and what proves it."],
    plan: EVERY_PLAN,
    link: { href: "/ai", label: "Connect ChatGPT or Claude" },
    rows: [{ text: "“What should I do next in ZAVQERA?”", note: "" }, { text: "“Mark ‘Book an appointment’ as done. The reference is 48213.”", note: "" }],
  },
  {
    id: "opportunities",
    title: "Opportunity Intelligence",
    text: ["Score the ideas you are weighing, keep the evidence for each one, and turn the best into a checklist."],
    plan: EVERY_PLAN,
    rows: [{ text: "Demand", note: "Evidence kept" }, { text: "Cost to start", note: "Evidence kept" }, { text: "Best next step", note: "Open", state: "open" }],
  },
];

export default async function FeaturesPage() {
  const t = await getTranslate();
  return <div className="container features-page">
    <header className="features-head">
      <h1><LocalizedText en="Everything you need to know the work was done" /></h1>
      <p><LocalizedText en="This is what you have after signing in. Most of it is free, and you need no card to start." /></p>
    </header>
    <div className="features-list">
      {features.map((feature) => <section className="feature" id={feature.id} key={feature.id} aria-labelledby={`${feature.id}-title`}>
        <div>
          <h2 id={`${feature.id}-title`}>{t(feature.title)}</h2>
          {feature.text.map((text) => <p key={text}>{t(text)}</p>)}
          <p className="feature-plan">{t(feature.plan)}</p>
          {feature.link && <Link className="feature-link" href={feature.link.href}>{t(feature.link.label)}</Link>}
        </div>
        {/* A picture of the idea, not data: hidden from screen readers. */}
        <div className="feature-view" aria-hidden="true">
          <ul>{feature.rows.map((row) => <li key={row.text} className={row.state ? `is-${row.state}` : undefined}><span className="feature-dot" /><span>{t(row.text)}</span>{row.note && <small>{t(row.note)}</small>}</li>)}</ul>
        </div>
      </section>)}
    </div>
    <section className="home-final">
      <div><h2><LocalizedText en="Try it with a plan you already have" /></h2><p><LocalizedText en="Free plan, no card. Your team joins free." /></p></div>
      <div className="home-final-actions">
        <Link className="button" href="/try"><LocalizedText en="Paste a plan" /></Link>
        <Link href="/pricing"><LocalizedText en="Pricing" /></Link>
      </div>
    </section>
  </div>;
}
