import type { Metadata } from "next";
import Link from "next/link";
import { LocalizedText } from "../components/localized-text";
import { getLanguage, getTranslate } from "../lib/i18n-server";
import { guidePath } from "../lib/guides";
import { readSignedIn } from "../components/shell";
import { GoalStarter } from "../components/goal-starter";
import { homeStructuredData, jsonLdScript } from "../lib/site-schema.mjs";

// The home page had no canonical link while every other public page has one;
// Google then picked its own canonical for zavqera.com and its variants.
export const metadata: Metadata = { alternates: { canonical: "/" } };

// The home page says what ZAVQERA is for in one look: an assistant can write
// the plan, ZAVQERA makes sure it gets done, with an owner, a due date and
// proof on every step. The first thing a visitor can do is paste a plan they
// already have (most people arriving have one in a chat), or describe a goal.
const capabilities = [
  {
    number: "01",
    title: "Bring any plan",
    description: "Paste a plan from ChatGPT or Claude, start from a ready-made checklist, or describe your goal. Every line becomes a step.",
    icon: "steps",
    tone: "teal",
  },
  {
    number: "02",
    title: "Give every step an owner",
    description: "Assign steps to people on your team with a due date. Each person sees what is theirs and what is late.",
    icon: "target",
    tone: "blue",
  },
  {
    number: "03",
    title: "Keep the proof",
    description: "When a step is done, save a note, a link or a photo, so anyone can check the work later.",
    icon: "evidence",
    tone: "amber",
  },
];

function CapabilityIcon({ kind }: { kind: string }) {
  if (kind === "target") return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/></svg>;
  if (kind === "steps") return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16M4 12h11M4 19h7"/><circle cx="19" cy="12" r="2"/><circle cx="15" cy="19" r="2"/></svg>;
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.5 5.2 5.8.9-4.2 4.1 1 5.8-5.1-2.7-5.1 2.7 1-5.8-4.2-4.1 5.8-.9L12 3Z"/></svg>;
}

export default async function HomePage() {
  const t = await getTranslate();
  const signedIn = await readSignedIn();
  const language = await getLanguage();
  return <div className="landing-page">
    {/* What ZAVQERA is, for search engines and AI assistants: the company,
        the site and the product with its real prices. */}
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(homeStructuredData()) }} />
    <section className="landing-hero">
      <div className="landing-hero-copy">
        <Link className="eyebrow landing-chatgpt-badge" href="/ai"><span className="landing-live-dot" aria-hidden="true" /> <LocalizedText en="Now in the ChatGPT app directory" /> <span aria-hidden="true">→</span></Link>
        <h1><LocalizedText en="ChatGPT can create the plan." /> <span><LocalizedText en="ZAVQERA makes sure the plan gets done." /></span></h1>
        <p className="landing-lede"><LocalizedText en="Paste any plan, from ChatGPT, Claude, a document or your own notes. Every line becomes a step with an owner, a due date and proof when it is done." /></p>
        {/* The first thing a visitor can do is bring the plan they already
            have, before any account. Describing a goal is one tab away. */}
        <GoalStarter mode="preview" initialTab="paste" />
        <div className="landing-hero-actions">
          {signedIn
            ? <Link className="button button-quiet" href="/app"><LocalizedText en="Open workspace" /> <span aria-hidden="true">→</span></Link>
            : <Link className="button button-quiet" href="/auth/sign-up"><LocalizedText en="Start free" /> <span aria-hidden="true">→</span></Link>}
          <Link className="button button-quiet" href="/checklists"><LocalizedText en="Browse the checklists" /></Link>
        </div>
        <div className="landing-trust-line"><span aria-hidden="true">✓</span> <LocalizedText en="Free plan, no card. Your team joins free." /></div>
      </div>
      <div className="landing-visual" role="group" aria-label={t("Illustrative view of a team checklist")}>
        <div className="landing-visual-top"><span className="landing-window-dots"><i/><i/><i/></span><span><LocalizedText en="TEAM CHECKLIST" /></span><span className="landing-preview-tag"><LocalizedText en="Illustrative view" /></span></div>
        <div className="landing-visual-heading"><span className="landing-mission-symbol" aria-hidden="true">◎</span><div><p><LocalizedText en="CHECKLIST" /></p><strong><LocalizedText en="Client onboarding" /></strong></div><span className="status status-active"><LocalizedText en="Active" /></span></div>
        <p className="landing-visual-intent"><LocalizedText en="Each step has an owner, a due date and proof." /></p>
        <div className="landing-visual-section"><span><LocalizedText en="Steps" /></span><span><LocalizedText en="2 of 9 done" /></span></div>
        <div className="landing-mini-step"><span className="landing-step-check">✓</span><div><strong><LocalizedText en="Get the contract signed" /></strong><small><LocalizedText en="Done by Sara · Proof: signed contract" /></small></div></div>
        <div className="landing-mini-step"><span className="landing-step-check">✓</span><div><strong><LocalizedText en="Send the deposit request" /></strong><small><LocalizedText en="Done by Omar · Proof: invoice paid" /></small></div></div>
        <div className="landing-mini-step landing-mini-step-current"><span className="landing-step-number">3</span><div><strong><LocalizedText en="Get access to the accounts" /></strong><small><LocalizedText en="Lina · 2 days late" /></small></div></div>
        <div className="landing-visual-footer"><span><i className="landing-indicator" /> <LocalizedText en="Owner on every step" /></span><span><LocalizedText en="Proof you can check" /></span></div>
      </div>
    </section>

    {/* Resolution season: the one free tool every visitor can use for themselves. */}
    <section className="landing-season" aria-label={t("Resolution Receipts")}>
      <Link className="landing-season-card" href="/resolutions">
        <span className="landing-season-mini" aria-hidden="true"><strong>2027</strong><i />✓ ✓ ✓ · · ·<br />· · · · · ·<br />0 / 12<i /></span>
        <span className="landing-season-copy">
          <span className="eyebrow"><LocalizedText en="New Year 2027" /></span>
          <h2><LocalizedText en="Turn your resolution into a receipt" /></h2>
          <p><LocalizedText en="Type your 2027 goal and get 12 monthly check-ins with proof, plus a receipt to share. Free, no account." /></p>
        </span>
        <span className="button landing-season-go"><LocalizedText en="Make my receipt" /> <span aria-hidden="true">→</span></span>
      </Link>
    </section>

    <section className="landing-featured" aria-label={t("Featured in")}>
      <span><LocalizedText en="Featured in" /></span>
      <a href="https://startupvalley.news/de/zavqera-ki-checklisten/" target="_blank" rel="noopener noreferrer"><img src="/press/startupvalley.png" alt="StartupValley" width={140} height={58} loading="lazy" /></a>
      <a className="landing-featured-name" href="https://menastartupdigest.com/norways-zavqera-launches-free-arabic-task-tracker-for-small-businesses/" target="_blank" rel="noopener noreferrer"><LocalizedText en="MENA Startup Digest" /></a>
    </section>

    <section className="landing-capabilities">
      <div className="landing-section-heading"><div><p className="eyebrow"><LocalizedText en="Built for the work you repeat" /></p><h2><LocalizedText en="Onboarding, month-end, handoffs. Done the same way every time." /></h2></div><p><LocalizedText en="ZAVQERA turns the processes a small team repeats into checklists everyone can follow, with the proof kept in one place." /></p></div>
      <div className="landing-capability-grid">{capabilities.map((item) => <article className="landing-capability-card" key={item.number}>
        <div className={`landing-capability-icon landing-capability-${item.tone}`}><CapabilityIcon kind={item.icon}/></div>
        <span className="landing-capability-number">{item.number}</span>
        <h3>{t(item.title)}</h3>
        <p>{t(item.description)}</p>
      </article>)}</div>
    </section>

    {/* What sets ZAVQERA apart for a service business: the client sees the
        proof, and helpers outside the team finish their steps from an email. */}
    <section className="landing-how landing-client-proof">
      <div><p className="eyebrow"><LocalizedText en="For work done for clients" /></p><h2><LocalizedText en="Send your client proof of every step." /></h2><p><LocalizedText en="When the work is done, send one link: each step, when it was done, and the photos. Your team's names stay private." /></p></div>
      <div className="landing-how-steps">
        <div><span>1</span><strong><LocalizedText en="Give a step to anyone" /></strong><p><LocalizedText en="A cleaner or a contractor gets an email and marks the step done from their phone. No account needed." /></p></div>
        <div><span>2</span><strong><LocalizedText en="Proof with a photo" /></strong><p><LocalizedText en="Each finished step keeps a note, a link or a photo taken on the spot." /></p></div>
        <div><span>3</span><strong><LocalizedText en="One link for the client" /></strong><p><LocalizedText en="Your client opens the report and sees what was done and when, with nothing to install." /></p></div>
      </div>
    </section>

    {/* Everything else a visitor might look for, in one calm place below the
        fold instead of a stack of links under the first box. */}
    <section className="landing-explore" aria-labelledby="landing-explore-title">
      <h2 id="landing-explore-title"><LocalizedText en="More ways to start" /></h2>
      <div className="landing-explore-grid">
        <Link href="/resolutions"><LocalizedText en="Resolution Receipts: turn your 2027 resolution into 12 monthly check-ins with proof" /> <span aria-hidden="true">→</span></Link>
        <Link href="/deadlines"><LocalizedText en="Deadline Study: only 1 in 6 software deadlines is met. Check your repository" /> <span aria-hidden="true">→</span></Link>
        <Link href="/promises"><LocalizedText en="Promise Tracker: did big companies ship on the date they promised?" /> <span aria-hidden="true">→</span></Link>
        <Link href="/checklists"><LocalizedText en="Browse the checklists" /> <span aria-hidden="true">→</span></Link>
        <Link href="/tools"><LocalizedText en="Free tools: duty rota, RACI matrix, handover template, onboarding plan and more" /> <span aria-hidden="true">→</span></Link>
        <Link href={language === "ar" ? "/ar/prompts" : "/prompts"}><LocalizedText en="Free ChatGPT and Claude prompts that come back as a checklist" /> <span aria-hidden="true">→</span></Link>
        <Link href="/extension"><LocalizedText en="Get the free extension: a checklist button under every ChatGPT, Claude and Gemini answer" /> <span aria-hidden="true">→</span></Link>
        <Link href="/ai"><LocalizedText en="AI assistants" /> <span aria-hidden="true">→</span></Link>
        <Link href="/compare"><LocalizedText en="Compare with Process Street, Trello and Manifestly" /> <span aria-hidden="true">→</span></Link>
        <Link href="/compare/zavqera-vs-chatgpt-claude-gemini"><LocalizedText en="Compare with ChatGPT, Claude and Gemini" /> <span aria-hidden="true">→</span></Link>
        <Link href={guidePath(language)}><LocalizedText en="Read the step-by-step guides, with official sources" /> <span aria-hidden="true">→</span></Link>
        <Link href="/templates"><LocalizedText en="Plans for other goals" /> <span aria-hidden="true">→</span></Link>
      </div>
    </section>

    <section className="landing-final-cta"><div><p className="eyebrow"><LocalizedText en="Start with one checklist" /></p><h2><LocalizedText en="Run your next process with an owner on every step." /></h2><p><LocalizedText en="Pick a checklist, invite your team and see who does what, by when." /></p></div><div className="landing-final-actions">{signedIn ? <Link className="button" href="/app"><LocalizedText en="Open workspace" /> <span aria-hidden="true">→</span></Link> : <Link className="button" href="/try"><LocalizedText en="Get a plan for your goal" /> <span aria-hidden="true">→</span></Link>}<Link className="landing-pricing-link" href="/pricing"><LocalizedText en="Pricing" /></Link></div></section>
  </div>;
}
