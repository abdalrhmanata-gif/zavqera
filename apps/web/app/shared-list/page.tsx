import type { Metadata } from "next";
import Link from "next/link";
import { SharedListLanguage } from "../../components/shared-list-language";
import { SharedListMaker } from "../../components/shared-list-maker";
import { SITE_URL } from "../../lib/guides";
import { sharePicture } from "../../lib/share-cards";
import { LIST_QUESTIONS } from "../../lib/shared-list-questions.mjs";
import { SHARED_PATH } from "../../lib/shared-list.mjs";
import { LIST_WORDS_BY_LANG, listDirection } from "../../lib/shared-list-words/index.mjs";
import { jsonLdScript } from "../../lib/site-schema.mjs";
import { readListLanguage } from "../../lib/supabase/shared-list";
import { TODO_MOVE_LANGUAGES, TODO_MOVE_WORDS, todoMovePath } from "../../lib/todo-move/index.mjs";

// Make a list, send one link, everybody is in. The words are in
// lib/shared-list-words, in fourteen languages.

export async function generateMetadata(): Promise<Metadata> {
  const W = LIST_WORDS_BY_LANG[await readListLanguage()];
  const card = { title: W.metaTitle, description: W.metaDescription };
  return {
    title: { absolute: `${W.metaTitle} · Zavqera` },
    description: W.metaDescription,
    alternates: { canonical: SHARED_PATH },
    openGraph: { ...card, images: sharePicture(SHARED_PATH), url: `${SITE_URL}${SHARED_PATH}`, type: "website", siteName: "ZAVQERA" },
    twitter: { card: "summary_large_image", ...card, images: sharePicture(SHARED_PATH) },
  };
}

export default async function SharedListHomePage() {
  const lang = await readListLanguage();
  const W = LIST_WORDS_BY_LANG[lang];
  const move = TODO_MOVE_LANGUAGES.includes(lang) ? lang : "en";
  const questions = LIST_QUESTIONS[lang];
  const url = `${SITE_URL}${SHARED_PATH}`;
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
      <SharedListLanguage lang={lang} label={W.language} />
    </div>
  </div>;
}
