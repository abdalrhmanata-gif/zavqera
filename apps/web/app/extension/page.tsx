import type { Metadata } from "next";
import Link from "next/link";
import { GoalStarter } from "../../components/goal-starter";
import { LocalizedText } from "../../components/localized-text";
import { getTranslate } from "../../lib/i18n-server";
import { CHROME_STORE_URL, EDGE_SAVES_FILES, EDGE_STORE_URL } from "../../lib/extension.mjs";
import { sharePicture } from "../../lib/share-cards";

// The page the browser extension's store listing links to, and the one to
// share when telling people about it. It works before the store does: the
// paste box below does the same thing by hand.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  const title = t("Save ChatGPT, Claude and Gemini answers as PDF, Word or Excel · Zavqera");
  const description = t("A free browser extension: save an AI answer as a PDF, Word or Excel file with one press, or turn its plan into a checklist with an owner, a due date and proof on every step.");
  return { title, description, alternates: { canonical: "/extension" }, openGraph: { title, description, type: "website", images: sharePicture("/extension") }, twitter: { card: "summary_large_image" } };
}

export default async function ExtensionPage() {
  const t = await getTranslate();
  return <div className="container extension-page">
    <section className="try-hero extension-hero">
      <p className="eyebrow"><LocalizedText en="Free browser extension" /></p>
      <h1><LocalizedText en="Save any AI answer. Or turn it into a checklist." /></h1>
      <p className="landing-lede"><LocalizedText en="Good answers from ChatGPT, Claude and Gemini get lost in the chat. The free ZAVQERA extension adds a row of buttons under each one: save it as a PDF, a Word document or an Excel sheet, or turn a plan into steps with an owner, a due date and proof." /></p>
      <div className="extension-actions">
        {CHROME_STORE_URL
          ? <a className="button" href={CHROME_STORE_URL} rel="noopener"><LocalizedText en="Add to Chrome, free" /> <span aria-hidden="true">→</span></a>
          : <span className="extension-pending"><LocalizedText en="In review at the Chrome Web Store. Until it is live, paste a plan below: it does the same." /></span>}
        {EDGE_STORE_URL && <a className="button button-quiet" href={EDGE_STORE_URL} rel="noopener"><LocalizedText en="Add to Edge, free" /> <span aria-hidden="true">→</span></a>}
      </div>
      <p className="goal-starter-note"><LocalizedText en="Listed in the Chrome Web Store and Microsoft Edge Add-ons. Works in Chrome, Edge, Brave and other Chromium browsers." /></p>
      {EDGE_STORE_URL && !EDGE_SAVES_FILES && <p className="goal-starter-note"><LocalizedText en="In Edge, the PDF, Word and Excel buttons come with version 1.1, which Microsoft is still reviewing." /></p>}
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
          {["PDF", "Word", "Excel"].map((format) => <span className="extension-demo-button extension-demo-file" key={format}>{format}</span>)}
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
        <div><span>2</span><strong><LocalizedText en="Press" /></strong><p><LocalizedText en="Press PDF, Word or Excel under the answer to save it, or “Turn into checklist” to get steps. On any other page, select some text and press the toolbar button." /></p></div>
        <div><span>3</span><strong><LocalizedText en="Get it done" /></strong><p><LocalizedText en="Your file is ready to edit or send. A plan opens as steps: give each one an owner and a date, and keep proof when it is done." /></p></div>
      </div>
    </section>

    <section className="card extension-privacy">
      <h2><LocalizedText en="Private by design" /></h2>
      <p><LocalizedText en="The extension reads a page only when you press one of its buttons or use its menu, and it keeps no history. PDF, Word and Excel files are made inside your browser; their text is not sent to us. “Turn into checklist” sends the text to ZAVQERA, which shows it to you as steps. Nothing is saved to an account until you press Save." /></p>
      <p><Link href="/privacy"><LocalizedText en="Read the privacy policy" /> <span aria-hidden="true">→</span></Link></p>
    </section>

    <section className="try-again">
      <h2><LocalizedText en="Try it now, without the extension" /></h2>
      <GoalStarter mode="preview" inputId="extension-paste" initialTab="paste" />
    </section>
  </div>;
}
