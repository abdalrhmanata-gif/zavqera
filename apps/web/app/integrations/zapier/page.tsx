import Link from "next/link";
import type { Metadata } from "next";
import { LocalizedText } from "../../../components/localized-text";

// The public help page for ZAVQERA's Zapier integration: what it can do, how
// to connect it and what Zapier can see. Zapier's review asks for this page,
// and the invite link lets people use the integration while it is in beta.

export const metadata: Metadata = {
  title: "ZAVQERA + Zapier: connect your checklists to thousands of apps",
  description: "Create ZAVQERA Missions from forms, emails and spreadsheets, and send new Missions to Slack, Gmail or Google Sheets with Zapier. No code.",
  alternates: { canonical: "https://zavqera.com/integrations/zapier" },
};

/** Zapier's invite link for the ZAVQERA integration while it is in beta (app 253364). */
const ZAPIER_INVITE_URL = "https://zapier.com/developer/public-invite/253364/3ef4b7ee32e30ea1c191965cc1858f2f/";
const SUPPORT_EMAIL = "hello@zavqera.com";

const TRIGGERS = ["New Mission: starts a Zap when a Mission is created in ZAVQERA."];
const ACTIONS = [
  "Create Mission: a new checklist with a goal, steps and a target date.",
  "Create Mission From Template: a ready-made checklist with the steps filled in.",
  "Add Steps to Mission: one step per line, added at the end.",
  "Complete Step: marks a step done with a proof note or link.",
  "Find Mission: finds a Mission by name.",
];
const IDEAS = [
  "A new Google Forms or Typeform answer creates a Mission with the steps your team always follows.",
  "A starred Gmail email becomes a Mission, so the request does not get lost.",
  "Every new Mission is posted in a Slack channel, so the team sees what started.",
  "A new row in Google Sheets adds a step to a Mission.",
];

export default function ZapierIntegrationPage() {
  return <div className="container ai-page">
    <p className="eyebrow"><LocalizedText en="ZAVQERA for Zapier" /></p>
    <h1 className="detail-title"><LocalizedText en="Connect ZAVQERA to the apps you already use" /></h1>
    <p className="detail-intent"><LocalizedText en="Create Missions from forms, emails and spreadsheets, and send new Missions to Slack, Gmail or Google Sheets. No code." /></p>

    <section className="card" aria-labelledby="zapier-start">
      <h2 id="zapier-start"><LocalizedText en="Use ZAVQERA in Zapier" /></h2>
      <p><LocalizedText en="The integration is in beta. Open the invite link, accept it in your Zapier account, then choose ZAVQERA when you build a Zap." /></p>
      <a className="button" href={ZAPIER_INVITE_URL} target="_blank" rel="noopener noreferrer"><LocalizedText en="Add ZAVQERA to Zapier" /></a>
    </section>

    <section className="card" aria-labelledby="zapier-ideas">
      <h2 id="zapier-ideas"><LocalizedText en="Ideas to start with" /></h2>
      <ul className="ai-examples">{IDEAS.map((idea) => <li key={idea}><LocalizedText en={idea} /></li>)}</ul>
    </section>

    <section className="card" aria-labelledby="zapier-abilities">
      <h2 id="zapier-abilities"><LocalizedText en="Triggers, actions and searches" /></h2>
      <ul>{[...TRIGGERS, ...ACTIONS].map((item) => <li key={item}><LocalizedText en={item} /></li>)}</ul>
      <p className="action-hint"><LocalizedText en="It cannot delete Missions, change your account or billing, or see anything outside your workspace." /></p>
    </section>

    <section className="card" aria-labelledby="zapier-connect">
      <h2 id="zapier-connect"><LocalizedText en="Connect it in a minute" /></h2>
      <ol className="calendar-steps">
        <li><LocalizedText en="In a Zap, choose ZAVQERA and press Sign in." /></li>
        <li><LocalizedText en="Sign in to ZAVQERA when asked and press Allow." /></li>
        <li><LocalizedText en="Pick a trigger or action and test it with one of your Missions." /></li>
      </ol>
      <p className="action-hint"><LocalizedText en="ZAVQERA's Zapier integration is included in every ZAVQERA plan, including Free. Zapier's own plan limits apply." /></p>
    </section>

    <section className="card" aria-labelledby="zapier-privacy">
      <h2 id="zapier-privacy"><LocalizedText en="Your data and your control" /></h2>
      <ul>
        <li><LocalizedText en="You approve Zapier on zavqera.com. It receives access to your account only, never your password." /></li>
        <li><LocalizedText en="Everything it does runs with your permissions, exactly as on the website." /></li>
        <li><LocalizedText en="You can remove Zapier at any time, and it stops at once." /> <Link href="/app/connections"><LocalizedText en="Connected AI apps" /></Link></li>
      </ul>
      <p className="action-hint"><Link href="/integrations/zapier/api"><LocalizedText en="API documentation" /></Link> · <Link href="/ai"><LocalizedText en="ZAVQERA for AI assistants" /></Link> · <Link href="/privacy"><LocalizedText en="Privacy" /></Link> · <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></p>
    </section>
  </div>;
}
