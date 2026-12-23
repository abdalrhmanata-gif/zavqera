import type { Metadata } from "next";
import Link from "next/link";
import { TidyPasteTool } from "../../components/tidy-paste-tool";
import { SITE_URL } from "../../lib/guides";
import { sharePicture } from "../../lib/share-cards";
import { TIDY_PASTE as W, TIDY_PASTE_PATH } from "../../lib/tidy-paste.mjs";

// The free tool, and the home page and help page of the Google Docs add-on in
// apps/docs-addon. Google's review reads it, so it must say what the add-on
// does and what it can see. English on purpose; the words are in
// lib/tidy-paste.mjs.

export const metadata: Metadata = {
  title: { absolute: `${W.metaTitle} · Zavqera` },
  description: W.metaDescription,
  alternates: { canonical: TIDY_PASTE_PATH },
  openGraph: { title: W.metaTitle, description: W.metaDescription, url: `${SITE_URL}${TIDY_PASTE_PATH}`, type: "website", siteName: "ZAVQERA", locale: "en", images: sharePicture(TIDY_PASTE_PATH) },
};

export default function TidyPastePage() {
  return <div className="container extension-page" lang="en" dir="ltr">
    <section className="try-hero extension-hero">
      <p className="eyebrow">{W.eyebrow}</p>
      <h1>{W.title}</h1>
      <p className="landing-lede">{W.lead}</p>
    </section>

    <TidyPasteTool />

    <section className="best-section">
      <h2>{W.cleansTitle}</h2>
      <div className="best-table-wrap tidy-cleans" tabIndex={0}>
        <table className="best-table data-table">
          <thead><tr>{W.cleansColumns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
          <tbody>{W.cleans.map(([mark, becomes]) => <tr key={mark}><th scope="row"><code>{mark}</code></th><td>{becomes}</td></tr>)}</tbody>
        </table>
      </div>
    </section>

    <section className="best-section" id="add-on">
      <h2>{W.addonTitle}</h2>
      <p>{W.addonText} {W.addonStatus}</p>
      <ol>{W.addonSteps.map((step) => <li key={step}>{step}</li>)}</ol>
      <h3>{W.addonDataTitle}</h3>
      <ul>{W.addonData.map((line) => <li key={line}>{line}</li>)}</ul>
      <p><Link href="/privacy#tidy-paste">{W.privacyLink}</Link></p>
    </section>

    <section className="best-section" id="help">
      <h2>{W.questionsTitle}</h2>
      {W.questions.map(([question, answer]) => <div key={question}><h3>{question}</h3><p>{answer}</p></div>)}
      <p className="goal-starter-note">{W.trademark}</p>
    </section>
  </div>;
}
