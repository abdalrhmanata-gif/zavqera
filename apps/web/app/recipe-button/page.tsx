import type { Metadata } from "next";
import Link from "next/link";
import { RecipeButtonMaker } from "../../components/recipe-button-maker";
import { SITE_URL } from "../../lib/guides";
import { RECIPE_BUTTON as W, RECIPE_BUTTON_PATH } from "../../lib/recipe-button.mjs";
import { sharePicture } from "../../lib/share-cards";
import { jsonLdScript } from "../../lib/site-schema.mjs";

// For people with a recipe site. English on purpose; the button itself speaks
// fourteen languages. The words are in lib/recipe-button.mjs.

export const metadata: Metadata = {
  title: { absolute: `${W.metaTitle} · Zavqera` },
  description: W.metaDescription,
  alternates: { canonical: RECIPE_BUTTON_PATH },
  openGraph: { title: W.metaTitle, description: W.metaDescription, url: `${SITE_URL}${RECIPE_BUTTON_PATH}`, type: "website", siteName: "ZAVQERA", locale: "en", images: sharePicture(RECIPE_BUTTON_PATH) },
};

const structured = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: W.questions.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })),
};

export default function RecipeButtonPage() {
  return <div className="container extension-page" lang="en" dir="ltr">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(structured) }} />
    <section className="try-hero extension-hero">
      <p className="eyebrow">{W.eyebrow}</p>
      <h1>{W.title}</h1>
      <p className="landing-lede">{W.lead}</p>
    </section>

    <RecipeButtonMaker />

    <section className="best-section">
      <h2 id="where">{W.whereTitle}</h2>
      <div className="best-table-wrap recipe-where" tabIndex={0} role="region" aria-labelledby="where">
        <table className="best-table data-table">
          <thead><tr>{W.whereColumns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
          <tbody>{W.where.map(([place, site, one]) => <tr key={place}><th scope="row">{place}</th><td data-label={W.whereColumns[1]}>{site}</td><td data-label={W.whereColumns[2]}>{one}</td></tr>)}</tbody>
        </table>
      </div>
      <p className="goal-starter-note">{W.whereNote}</p>
    </section>

    <section className="best-section">
      <h2>{W.questionsTitle}</h2>
      {W.questions.map(([question, answer]) => <div key={question}><h3>{question}</h3><p>{answer}</p></div>)}
      <p><Link href="/privacy#recipe-button" prefetch={false}>{W.privacyLink}</Link></p>
      <p className="goal-starter-note">{W.trademark}</p>
    </section>
  </div>;
}
