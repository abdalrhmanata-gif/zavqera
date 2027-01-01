import type { Metadata } from "next";
import { FailedInspectionTool } from "../../components/failed-inspection-tool";
import { LinkToolQuestions, LinkToolSchema } from "../../components/link-tool-parts";
import { INSPECTION_PATH, INSPECTION_SOURCES, INSPECTION_WORDS as W, NYC_FIXES, NYC_MOST_CITED } from "../../lib/failed-inspection.mjs";
import { SITE_URL } from "../../lib/guides";
import { sharePicture } from "../../lib/share-cards";

// For a restaurant that just had a bad inspection. English on purpose: the
// cities' records are in English; the list itself can be in Spanish. The words
// and the rules are in lib/failed-inspection.mjs.

export const metadata: Metadata = {
  title: { absolute: `${W.metaTitle} · Zavqera` },
  description: W.metaDescription,
  alternates: { canonical: INSPECTION_PATH },
  openGraph: { title: W.metaTitle, description: W.metaDescription, url: `${SITE_URL}${INSPECTION_PATH}`, type: "website", siteName: "ZAVQERA", locale: "en", images: sharePicture(INSPECTION_PATH) },
  twitter: { card: "summary_large_image", title: W.metaTitle, description: W.metaDescription, images: sharePicture(INSPECTION_PATH) },
};

export default function FailedInspectionPage() {
  return <div className="container ask-page link-tool-page fix-page" lang="en" dir="ltr">
    <LinkToolSchema url={`${SITE_URL}${INSPECTION_PATH}`} name={W.metaTitle} description={W.metaDescription} lang="en" languages={["en", "es"]} questions={W.questions} category="BusinessApplication" />
    <header className="ask-head move-head">
      <h1>{W.title}</h1>
      <p>{W.lead}</p>
      <p className="ask-hint">{W.small}</p>
    </header>
    <FailedInspectionTool />
    <section className="move-text">
      <h2>{W.mostTitle}</h2>
      <p>{W.mostText.replace("{from}", NYC_MOST_CITED.from).replace("{to}", NYC_MOST_CITED.to)}</p>
      <div className="best-table-wrap" tabIndex={0}>
        <table className="best-table data-table">
          <thead><tr>{W.mostColumns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
          <tbody>{NYC_MOST_CITED.rows.map(([code, count]) => <tr key={code}><th scope="row">{code}</th><td>{count.toLocaleString("en-US")}</td><td>{NYC_FIXES[code][0]}</td></tr>)}</tbody>
        </table>
      </div>
    </section>
    <LinkToolQuestions title={W.questionsTitle} questions={W.questions} />
    <section className="move-text">
      <h2>{W.sourcesTitle}</h2>
      <ul>{W.sources.map(([label, key]) => <li key={key}><a href={INSPECTION_SOURCES[key]} rel="noopener">{label}</a></li>)}</ul>
    </section>
  </div>;
}
