import type { Metadata } from "next";
import Link from "next/link";
import { GoalStarter } from "../../components/goal-starter";
import { LocalizedText } from "../../components/localized-text";
import { getTranslate } from "../../lib/i18n-server";
import { CHROME_STORE_URL, EDGE_STORE_URL } from "../../lib/extension.mjs";
import { sharePicture } from "../../lib/share-cards";

// The page the browser extension's store listing links to, and the one to
// share when telling people about it. It works before the store does: the
// paste box below does the same thing by hand.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  const title = t("Turn ChatGPT, Claude and Gemini answers into checklists · Zavqera");
  const description = t("A free browser extension: one click under an AI answer turns its plan into a checklist with an owner, a due date and proof on every step.");
  return { title, description, alternates: { canonical: "/extension" }, openGraph: { title, description, type: "website", images: sharePicture("/extension") }, twitter: { card: "summary_large_image" } };
}

export default async function ExtensionPage() {
  const t = await getTranslate();
  return <div className="container extension-page">
    <section className="try-hero extension-hero">
      <p className="eyebrow"><LocalizedText en="Free browser extension" /></p>
      <h1><LocalizedText en="Turn any AI answer into a checklist." /></h1>
      <p className="landing-lede"><LocalizedText en="ChatGPT, Claude and Gemini write great plans, then the plan gets lost in the chat. The ZAVQERA extension adds one button under each answer: press it and the plan becomes steps you can give an owner, a due date and proof." /></p>
      <div className="extension-actions">
        {CHROME_STORE_URL
          ? <a className="button" href={CHROME_STORE_URL} rel="noopener"><LocalizedText en="Add to Chrome, free" /> <span aria-hidden="true">→</span></a>
          : <span className="extension-pending"><LocalizedText en="In review at the Chrome Web Store. Until it is live, paste a plan below: it does the same." /></span>}
        {EDGE_STORE_URL && <a className="button button-quiet" href={EDGE_STORE_URL} rel="noopener"><LocalizedText en="Add to Edge, free" /> <span aria-hidden="true">→</span></a>}
      </div>
      <p className="goal-starter-note"><LocalizedText en="Listed in the Chrome Web Store and Microsoft Edge Add-ons. Works in Chrome, Edge, Brave and other Chromium browsers." /></p>
    </section>

    <section className="extension-demo" aria-label={t("How the button looks under an answer")}>
      <div className="extension-demo-chat">
        <p className="extension-demo-question"><LocalizedText en="Give me a plan to open a small coffee shop." /></p>
        <div className="extension-demo-answer">
          <p><LocalizedText en="Here is a plan to open a small coffee shop:" /></p>
          <ol>
            <li><LocalizedText en="Write a one-page budget" /></li>
            <li><LocalizedText en="Check which permits your city requires" /></li>
            <li><LocalizedText en="Shortlist three locations" /></li>
            <li><LocalizedText en="Hire and train two baristas" /></li>
          </ol>
          <span className="extension-demo-button"><span aria-hidden="true">✓</span> <LocalizedText en="Turn into checklist" /></span>
        </div>
      </div>
      <span className="extension-demo-arrow" aria-hidden="true">→</span>
      <div className="extension-demo-result">
        <p className="eyebrow"><LocalizedText en="In ZAVQERA" /></p>
        <strong><LocalizedText en="Open a small coffee shop" /></strong>
        <ul>
          <li><span>1</span><LocalizedText en="Write a one-page budget" /><small><LocalizedText en="Sara · Friday" /></small></li>
          <li><span>2</span><LocalizedText en="Check which permits your city requires" /><small><LocalizedText en="Omar · next week" /></small></li>
          <li><span>3</span><LocalizedText en="Shortlist three locations" /><small><LocalizedText en="You" /></small></li>
        </ul>
      </div>
    </section>

    <section className="landing-how">
      <div><p className="eyebrow"><LocalizedText en="How it works" /></p><h2><LocalizedText en="From answer to done, in three steps." /></h2></div>
      <div className="landing-how-steps">
        <div><span>1</span><strong><LocalizedText en="Ask" /></strong><p><LocalizedText en="Ask ChatGPT, Claude or Gemini for a plan, as you already do." /></p></div>
        <div><span>2</span><strong><LocalizedText en="Press" /></strong><p><LocalizedText en="Press “Turn into checklist” under the answer, or select any text and right-click." /></p></div>
        <div><span>3</span><strong><LocalizedText en="Get it done" /></strong><p><LocalizedText en="Save it, give each step an owner and a date, and keep proof when it is done." /></p></div>
      </div>
    </section>

    <section className="card extension-privacy">
      <h2><LocalizedText en="Private by design" /></h2>
      <p><LocalizedText en="The extension reads an answer only when you press its button or use its menu. It has no server of its own, keeps no history and stores nothing in your browser. The text travels to ZAVQERA after “#” in the address, a part browsers never send to a server, and nothing is saved until you press Save." /></p>
      <p><Link href="/privacy"><LocalizedText en="Read the privacy policy" /> <span aria-hidden="true">→</span></Link></p>
    </section>

    <section className="try-again">
      <h2><LocalizedText en="Try it now, without the extension" /></h2>
      <GoalStarter mode="preview" inputId="extension-paste" initialTab="paste" />
    </section>
  </div>;
}
