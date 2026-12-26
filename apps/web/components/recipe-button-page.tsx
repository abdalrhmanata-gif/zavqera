import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "../lib/guides";
import { LINK_TOOL_WORDS } from "../lib/link-tool-words.mjs";
import { RECIPE_BUTTON_LANGUAGES, RECIPE_BUTTON_PATH, recipeButtonPath } from "../lib/link-tools.mjs";
import { RECIPE_BUTTON_WORDS, type RecipeButtonLanguage } from "../lib/recipe-button-words.mjs";
import { sharePicture } from "../lib/share-cards";
import { LIST_LANGUAGE_NAMES } from "../lib/shared-list-names.mjs";
import { jsonLdScript } from "../lib/site-schema.mjs";
import { PageLanguages } from "./page-languages";
import { RecipeButtonMaker } from "./recipe-button-maker";

// For people with a recipe site or a food blog. The button itself speaks
// fourteen languages; this page has the four in recipe-button-words.mjs.

const LANGUAGES = Object.keys(RECIPE_BUTTON_WORDS) as RecipeButtonLanguage[];
export const isRecipeButtonLanguage = (lang: string): lang is RecipeButtonLanguage => RECIPE_BUTTON_LANGUAGES.includes(lang);

export const recipeButtonAlternates = () => ({
  ...Object.fromEntries(LANGUAGES.map((lang) => [lang, `${SITE_URL}${recipeButtonPath(lang)}`])),
  "x-default": `${SITE_URL}${RECIPE_BUTTON_PATH}`,
});

export function recipeButtonMetadata(lang: RecipeButtonLanguage): Metadata {
  const { metaTitle: title, metaDescription: description } = RECIPE_BUTTON_WORDS[lang];
  const address = recipeButtonPath(lang);
  const pictures = sharePicture(address);
  return {
    title: { absolute: `${title} · Zavqera` },
    description,
    alternates: { canonical: address, languages: recipeButtonAlternates() },
    openGraph: { title, description, url: `${SITE_URL}${address}`, type: "website", siteName: "ZAVQERA", locale: lang, images: pictures },
    twitter: { card: "summary_large_image", title, description, images: pictures },
  };
}

export function RecipeButtonPage({ lang }: { lang: RecipeButtonLanguage }) {
  const W = RECIPE_BUTTON_WORDS[lang];
  const structured = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: lang,
    mainEntity: W.questions.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })),
  };
  return <div className="container extension-page" lang={lang} dir="ltr">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(structured) }} />
    <section className="try-hero extension-hero">
      <p className="eyebrow">{W.eyebrow}</p>
      <h1>{W.title}</h1>
      <p className="landing-lede">{W.lead}</p>
    </section>

    <RecipeButtonMaker words={W.maker} pageLang={lang} />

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
      <PageLanguages label={LINK_TOOL_WORDS[lang].language} current={lang} keep="site" items={LANGUAGES.map((item) => ({ lang: item, name: LIST_LANGUAGE_NAMES[item], href: recipeButtonPath(item) }))} />
    </section>
  </div>;
}
