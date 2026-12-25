import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "../lib/guides";
import { sharePicture } from "../lib/share-cards";
import { LIST_QUESTIONS } from "../lib/shared-list-questions.mjs";
import { SHARED_LANGUAGES, sharedHomePath } from "../lib/shared-list.mjs";
import { LIST_WORDS_BY_LANG, listDirection, type ListLanguage } from "../lib/shared-list-words/index.mjs";
import { jsonLdScript } from "../lib/site-schema.mjs";
import { TODO_MOVE_LANGUAGES, TODO_MOVE_WORDS, todoMovePath } from "../lib/todo-move/index.mjs";
import { SharedListLanguage } from "./shared-list-language";
import { SharedListMaker } from "./shared-list-maker";

// Make a list, send one link, everybody is in. /shared-list answers in the
// reader's language; /<language>/shared-list always speaks that one, because
// a search engine reads an address once and has no language of its own.

export const sharedHomeAlternates = () => ({
  ...Object.fromEntries(["en", ...SHARED_LANGUAGES].map((lang) => [lang, `${SITE_URL}${sharedHomePath(lang)}`])),
  "x-default": `${SITE_URL}${sharedHomePath("en")}`,
});

export function sharedHomeMetadata(lang: ListLanguage, path = sharedHomePath(lang)): Metadata {
  const W = LIST_WORDS_BY_LANG[lang];
  const card = { title: W.metaTitle, description: W.metaDescription };
  return {
    title: { absolute: `${W.metaTitle} · Zavqera` },
    description: W.metaDescription,
    alternates: { canonical: path, languages: sharedHomeAlternates() },
    openGraph: { ...card, images: sharePicture(path), url: `${SITE_URL}${path}`, type: "website", siteName: "ZAVQERA", locale: lang },
    twitter: { card: "summary_large_image", ...card, images: sharePicture(path) },
  };
}

export function SharedListHomePage({ lang, path = sharedHomePath(lang) }: { lang: ListLanguage; path?: string }) {
  const W = LIST_WORDS_BY_LANG[lang];
  const move = TODO_MOVE_LANGUAGES.includes(lang) ? lang : "en";
  const questions = LIST_QUESTIONS[lang];
  const url = `${SITE_URL}${path}`;
  const structured = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebApplication", "@id": `${url}#app`, url, name: W.metaTitle, description: W.metaDescription, applicationCategory: "LifestyleApplication", operatingSystem: "Any", isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, inLanguage: Object.keys(LIST_WORDS_BY_LANG), publisher: { "@type": "Organization", name: "ZAVQERA", url: SITE_URL } },
      { "@type": "FAQPage", inLanguage: lang, mainEntity: questions.all.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) },
    ],
  };
  return <div className="container ask-page list-maker-page" lang={lang} dir={listDirection(lang)}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(structured) }} />
    <header className="ask-head move-head">
      <h1>{W.title}</h1>
      <p>{W.lead}</p>
      <p className="ask-hint">{W.small}</p>
    </header>
    <SharedListMaker words={W} lang={lang} via="web" />
    <article className="move-text">
      <h2>{questions.title}</h2>
      {questions.all.map(([question, answer]) => <div key={question}><h3>{question}</h3><p>{answer}</p></div>)}
    </article>
    <div className="ask-quiet">
      <p>{W.whoSees}</p>
      <p><Link href={todoMovePath(move)} prefetch={false} hrefLang={move} lang={move}>{TODO_MOVE_WORDS[move].title}</Link></p>
      <SharedListLanguage lang={lang} label={W.language} home />
    </div>
  </div>;
}
