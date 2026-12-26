import Link from "next/link";
import { ASK_PATH } from "../lib/ask.mjs";
import type { AppLanguage } from "../lib/i18n-core";
import { SITE_URL } from "../lib/guides";
import { linkToolPath } from "../lib/link-tools.mjs";
import { LINK_TOOL_WORDS } from "../lib/link-tool-words.mjs";
import { LIST_PATH } from "../lib/live-list.mjs";
import { SHARED_PATH, sharedHomePath } from "../lib/shared-list.mjs";
import { jsonLdScript } from "../lib/site-schema.mjs";

// What the three one-link tools have in common: how they describe themselves
// to a search engine, the questions, and the way from one to the others.

type Questions = readonly (readonly [question: string, answer: string])[];

export function LinkToolSchema({ url, name, description, lang, languages, questions, category }: { url: string; name: string; description: string; lang: string; languages: readonly string[]; questions: Questions; category: string }) {
  const structured = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebApplication", "@id": `${url}#app`, url, name, description, applicationCategory: category, operatingSystem: "Any", isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, inLanguage: languages, publisher: { "@type": "Organization", name: "ZAVQERA", url: SITE_URL } },
      { "@type": "FAQPage", inLanguage: lang, mainEntity: questions.map(([question, text]) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text } })) },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(structured) }} />;
}

/** An answer, with the example of a filled-in list as a link that can be tried. */
function Answer({ text }: { text: string }) {
  const [before, example, after] = text.split(/(zavqera\.com\/\S*#title=[^\s.。」]+)/);
  if (!example) return <p>{text}</p>;
  return <p>{before}<a href={example.slice("zavqera.com".length)} rel="nofollow"><bdi dir="ltr">{example}</bdi></a>{after}</p>;
}

export function LinkToolQuestions({ title, questions }: { title: string; questions: Questions }) {
  return <section className="move-text">
    <h2>{title}</h2>
    {questions.map(([question, answer]) => <div key={question}><h3>{question}</h3><Answer text={answer} /></div>)}
  </section>;
}

function linkTools(lang: AppLanguage) {
  const W = LINK_TOOL_WORDS[lang];
  return [
    { path: SHARED_PATH, href: sharedHomePath(lang), words: W.shared },
    { path: LIST_PATH, href: linkToolPath(LIST_PATH, lang), words: W.list.name },
    { path: ASK_PATH, href: linkToolPath(ASK_PATH, lang), words: W.ask.name },
  ];
}

function LinkToolCards({ tools }: { tools: ReturnType<typeof linkTools> }) {
  return <ul>{tools.map(({ path, href, words: [name, text] }) => <li key={path}><Link href={href} prefetch={false}><b>{name}</b><span>{text}</span></Link></li>)}</ul>;
}

/** The other two tools, in the same language. */
export function MoreLinkTools({ lang, here }: { lang: AppLanguage; here: string }) {
  const W = LINK_TOOL_WORDS[lang];
  return <nav className="more-tools" aria-label={W.more}>
    <h2>{W.more}</h2>
    <LinkToolCards tools={linkTools(lang).filter((tool) => tool.path !== here)} />
  </nav>;
}

/** All three on the home page: what somebody can use at once, and send on. */
export function HomeLinkTools({ lang }: { lang: AppLanguage }) {
  const [heading, text] = LINK_TOOL_WORDS[lang].home;
  return <section className="home-section" aria-labelledby="home-links">
    <div className="home-section-head"><h2 id="home-links">{heading}</h2><p>{text}</p></div>
    <div className="more-tools home-links"><LinkToolCards tools={linkTools(lang)} /></div>
  </section>;
}
