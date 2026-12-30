import type { Metadata } from "next";
import Link from "next/link";
import { AnswerFilesTool } from "../../components/answer-files-tool";
import { ANSWER_FILES as W, ANSWER_FILES_PATH } from "../../lib/answer-files.mjs";
import { EXTENSION_IN_COPILOT } from "../../lib/extension.mjs";
import { SITE_URL } from "../../lib/guides";
import { sharePicture } from "../../lib/share-cards";

// For people who search for a way to save a Copilot answer. The tool comes
// first, then what Copilot can do by itself. English on purpose; the words are
// in lib/answer-files.mjs.

export const metadata: Metadata = {
  title: { absolute: `${W.metaTitle} · Zavqera` },
  description: W.metaDescription,
  alternates: { canonical: ANSWER_FILES_PATH },
  openGraph: { title: W.metaTitle, description: W.metaDescription, url: `${SITE_URL}${ANSWER_FILES_PATH}`, type: "website", siteName: "ZAVQERA", locale: "en", images: sharePicture(ANSWER_FILES_PATH) },
};

export default function AnswerFilesPage() {
  return <div className="container extension-page" lang="en" dir="ltr">
    <section className="try-hero extension-hero">
      <p className="eyebrow">{W.eyebrow}</p>
      <h1>{W.title}</h1>
      <p className="landing-lede">{W.lead}</p>
    </section>

    <AnswerFilesTool />

    <section className="best-section">
      <h2>{W.ownTitle}</h2>
      {W.own.map((line) => <p key={line}>{line}</p>)}
      <div className="best-table-wrap tidy-cleans" tabIndex={0}>
        <table className="best-table data-table">
          <thead><tr>{W.compareColumns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
          <tbody>{W.compare.map(([what, own, here]) => <tr key={what}><th scope="row">{what}</th><td>{own}</td><td>{here}</td></tr>)}</tbody>
        </table>
      </div>
    </section>

    <section className="best-section">
      <h2>{W.getsTitle}</h2>
      <ul>{W.gets.map(([format, text]) => <li key={format}><strong>{format}:</strong> {text}</li>)}</ul>
    </section>

    {EXTENSION_IN_COPILOT && <section className="best-section">
      <h2>{W.extensionTitle}</h2>
      <p>{W.extensionText} <Link href="/extension">{W.extensionLink}</Link></p>
    </section>}

    <section className="best-section">
      <h2>{W.questionsTitle}</h2>
      {W.questions.map(([question, answer]) => <div key={question}><h3>{question}</h3><p>{answer}</p></div>)}
      <p className="goal-starter-note">{W.trademark}</p>
    </section>
  </div>;
}
