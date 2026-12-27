import { QUIT_LABELS } from "../lib/daily-quit.mjs";
import type { Metadata } from "next";
import Link from "next/link";
import { LocalizedText } from "../components/localized-text";
import { getLanguage, getTranslate } from "../lib/i18n-server";
import { checklistChrome, checklistLanguage, checklistPath, checklistsIn } from "../lib/checklists.mjs";
import { readSignedIn } from "../components/shell";
import { GoalStarter } from "../components/goal-starter";
import { HomeLinkTools } from "../components/link-tool-parts";
import { homeStructuredData, jsonLdScript } from "../lib/site-schema.mjs";

// The home page had no canonical link while every other public page has one;
// Google then picked its own canonical for zavqera.com and its variants.
export const metadata: Metadata = { alternates: { canonical: "/" } };

// The home page answers three questions in order: what is this (the line and
// the record beside it), can I try it now (the box, before any account), and
// is it for my work (ready checklists for the trades that pay for this).
// Everything else on the site is in the footer of every page.

// The jobs people hand over to someone else, first: that is where proof counts.
const FEATURED = [
  "short-stay-turnover-cleaning-checklist",
  "restaurant-opening-closing-checklist",
  "client-onboarding-checklist",
  "kitchen-cleaning-schedule",
  "month-end-close-checklist",
  "employee-onboarding-checklist",
];

/** Up to six checklists in the reader's language, or in English where there are none. */
function readyChecklists(language: string) {
  const own = checklistsIn(language);
  const rank = (item: (typeof own)[number]) => {
    const place = FEATURED.indexOf(item.en ?? item.slug);
    return place === -1 ? FEATURED.length : place;
  };
  return [...(own.length ? own : checklistsIn("en"))].sort((a, b) => rank(a) - rank(b)).slice(0, 6);
}

export default async function HomePage() {
  const t = await getTranslate();
  const signedIn = await readSignedIn();
  const language = await getLanguage();
  const ready = readyChecklists(language);
  const chrome = checklistChrome(checklistLanguage(ready[0]));
  return <div className="home-page">
    {/* What ZAVQERA is, for search engines and AI assistants: the company,
        the site and the product with its real prices. */}
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(homeStructuredData()) }} />
    <section className="home-hero">
      <div className="home-hero-copy">
        <h1><span><LocalizedText en="ChatGPT can create the plan." /></span> <span><LocalizedText en="ZAVQERA makes sure the plan gets done." /></span></h1>
        <p className="home-lede"><LocalizedText en="Paste any plan, from ChatGPT, Claude, a document or your own notes. Every line becomes a step with an owner, a due date and proof when it is done." /></p>
        {/* The first thing a visitor can do is bring the plan they already
            have, before any account. Describing a goal is one tab away. */}
        <GoalStarter mode="preview" initialTab="paste" />
        <p className="home-trust">
          <span><LocalizedText en="Free plan, no card. Your team joins free." /></span>
          <Link href="/ai"><LocalizedText en="Now in Claude and ChatGPT" /></Link>
          {signedIn && <Link href="/app"><LocalizedText en="Open workspace" /></Link>}
        </p>
      </div>
      {/* The record is the product: what was done, by whom, and what shows it. */}
      <div className="home-record" role="group" aria-label={t("Illustrative view of a team checklist")}>
        <div className="home-record-head">
          <strong><LocalizedText en="Client onboarding" /></strong>
          <span><LocalizedText en="2 of 9 done" /></span>
        </div>
        <div className="home-record-bar" aria-hidden="true"><i /></div>
        <ol>
          <li className="is-done"><span className="home-record-mark" aria-hidden="true"><Check /></span><div><strong><LocalizedText en="Get the contract signed" /></strong><small><LocalizedText en="Done by Sara · Proof: signed contract" /></small></div></li>
          <li className="is-done"><span className="home-record-mark" aria-hidden="true"><Check /></span><div><strong><LocalizedText en="Send the deposit request" /></strong><small><LocalizedText en="Done by Omar · Proof: invoice paid" /></small></div></li>
          <li className="is-late"><span className="home-record-mark" aria-hidden="true">3</span><div><strong><LocalizedText en="Get access to the accounts" /></strong><small><LocalizedText en="Lina · 2 days late" /></small></div></li>
        </ol>
        <p className="home-record-note"><LocalizedText en="Illustrative view" /></p>
      </div>
    </section>

    <section className="home-press" aria-label={t("Featured in")}>
      <span><LocalizedText en="Featured in" /></span>
      <a href="https://startupvalley.news/de/zavqera-ki-checklisten/" target="_blank" rel="noopener noreferrer"><img src="/press/startupvalley.png" alt="StartupValley" width={140} height={58} loading="lazy" /></a>
      <a className="home-press-name" href="https://menastartupdigest.com/norways-zavqera-launches-free-arabic-task-tracker-for-small-businesses/" target="_blank" rel="noopener noreferrer"><LocalizedText en="MENA Startup Digest" /></a>
    </section>

    {/* The tools that spread by being used: each one is a link sent to others. */}
    <HomeLinkTools lang={language} />

    {/* The words of these cards are the checklists' own, in their language. */}
    <section className="home-section" aria-labelledby="home-ready">
      <div className="home-section-head">
        <h2 id="home-ready"><LocalizedText en="Start from a checklist that is already written" /></h2>
        <p><LocalizedText en="Each one says what proof to keep at every step. One press saves it to your workspace." /></p>
      </div>
      <ul className="home-ready" lang={checklistLanguage(ready[0])} dir={chrome.dir}>
        {ready.map((item) => <li key={item.slug}><Link href={checklistPath(item.slug)}><strong>{item.title}</strong><span>{chrome.stepsCount(item.steps.length)}</span></Link></li>)}
      </ul>
      <Link className="home-more" href={checklistPath(undefined, checklistLanguage(ready[0]))}><LocalizedText en="Browse the checklists" /></Link>
    </section>

    {/* A true sequence, so it is numbered. The last two steps are what sets
        ZAVQERA apart for a service business. */}
    <section className="home-section home-steps" aria-labelledby="home-steps">
      <div className="home-section-head">
        <h2 id="home-steps"><LocalizedText en="Onboarding, month-end, handoffs. Done the same way every time." /></h2>
      </div>
      <ol>
        <li><h3><LocalizedText en="Bring any plan" /></h3><p><LocalizedText en="Paste a plan from ChatGPT or Claude, start from a ready-made checklist, or describe your goal. Every line becomes a step." /></p></li>
        <li><h3><LocalizedText en="Give a step to anyone" /></h3><p><LocalizedText en="A cleaner or a contractor gets an email and marks the step done from their phone. No account needed." /></p></li>
        <li><h3><LocalizedText en="Keep the proof" /></h3><p><LocalizedText en="When a step is done, save a note, a link or a photo, so anyone can check the work later." /></p></li>
        <li><h3><LocalizedText en="One link for the client" /></h3><p><LocalizedText en="When the work is done, send one link: each step, when it was done, and the photos. Your team's names stay private." /></p></li>
      </ol>
    </section>

    {/* Resolution season: the one free tool every visitor can use for themselves. */}
    <section className="landing-season" aria-label={t("Resolution Receipts")}>
      <Link className="landing-season-card" href="/resolutions">
        <span className="landing-season-mini" aria-hidden="true"><strong>2027</strong><i />✓ ✓ ✓ · · ·<br />· · · · · ·<br />0 / 12<i /></span>
        <span className="landing-season-copy">
          <h2><LocalizedText en="Turn your resolution into a receipt" /></h2>
          <p><LocalizedText en="Type your 2027 goal and get 12 monthly check-ins with proof, plus a receipt to share. Free, no account." /></p>
        </span>
        <span className="button landing-season-go"><LocalizedText en="Make my receipt" /></span>
      </Link>
      {/* The game is in English only, so only English readers are pointed to it. */}
      {language === "en" && <p className="landing-season-more">{QUIT_LABELS.homeText} <Link href="/quit" prefetch={false}>{QUIT_LABELS.homeLink}</Link>{" "}Rather not do it alone? <Link href="/who-quits-first" prefetch={false}>Join a room in Who quits first?</Link></p>}
    </section>

    <section className="home-final">
      <div><h2><LocalizedText en="Run your next process with an owner on every step." /></h2><p><LocalizedText en="Pick a checklist, invite your team and see who does what, by when." /></p></div>
      <div className="home-final-actions">
        {signedIn
          ? <Link className="button" href="/app"><LocalizedText en="Open workspace" /></Link>
          : <Link className="button" href="/auth/sign-up"><LocalizedText en="Start free" /></Link>}
        <Link href="/pricing"><LocalizedText en="Pricing" /></Link>
      </div>
    </section>
  </div>;
}

function Check() {
  return <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>;
}
