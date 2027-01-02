import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "../lib/guides";
import { PLANNER_SHARE, PLANNER_SHARE_PATH } from "../lib/planner-share.mjs";
import { sharePicture } from "../lib/share-cards";
import { LIST_WORDS_BY_LANG, isListLanguage } from "../lib/shared-list-words/index.mjs";
import { sharedHomePath } from "../lib/shared-list.mjs";
import { TODO_MOVE_LANGUAGES, TODO_MOVE_SOURCES, TODO_MOVE_WORDS, todoMovePath } from "../lib/todo-move/index.mjs";
import { TODO_MOVER_STORES, TODO_MOVER_WORDS } from "../lib/todo-move/extension.mjs";
import { SharedListMaker } from "./shared-list-maker";

export const todoMoveAlternates = () => ({
  ...Object.fromEntries(TODO_MOVE_LANGUAGES.map((lang) => [lang, `${SITE_URL}${todoMovePath(lang)}`])),
  "x-default": `${SITE_URL}${todoMovePath("en")}`,
});

export function todoMoveMetadata(lang: string): Metadata {
  const W = TODO_MOVE_WORDS[lang];
  const path = todoMovePath(lang);
  const card = { title: W.metaTitle, description: W.metaDescription };
  return {
    title: { absolute: `${W.metaTitle} · Zavqera` },
    description: W.metaDescription,
    alternates: { canonical: path, languages: todoMoveAlternates() },
    openGraph: { ...card, images: sharePicture(path), url: `${SITE_URL}${path}`, type: "article", siteName: "ZAVQERA", locale: lang },
    twitter: { card: "summary_large_image", ...card, images: sharePicture(path) },
  };
}

/** Moving a shared To Do list: the tool first, then how, what Microsoft said, and what this is not. */
export function TodoMovePage({ lang }: { lang: string }) {
  const W = TODO_MOVE_WORDS[lang];
  if (!isListLanguage(lang)) return null;
  const mover = TODO_MOVER_WORDS[lang];
  const stores = (["edge", "chrome"] as const).filter((store) => TODO_MOVER_STORES[store]);
  return <div className="container ask-page list-maker-page" lang={lang} dir="ltr">
    <header className="ask-head move-head">
      <h1>{W.title}</h1>
      <p>{W.lead}</p>
    </header>
    <SharedListMaker words={LIST_WORDS_BY_LANG[lang]} lang={lang} via="todo" />
    <article className="move-text">
      {mover && stores.length > 0 && <section>
        <h2>{mover.title}</h2>
        <p>{mover.text}</p>
        <p className="move-stores">{stores.map((store) => <a key={store} className="button" href={TODO_MOVER_STORES[store] ?? undefined} rel="noopener">{mover[store]}</a>)}</p>
      </section>}
      <h2>{W.moversTitle}</h2>
      <p>{W.movers}</p>
      <h2>{W.howTitle}</h2>
      <ol>{W.how.map((line) => <li key={line}>{line}</li>)}</ol>
      <h2>{W.factsTitle}</h2>
      <ul>{W.facts.map((line) => <li key={line}>{line}</li>)}</ul>
      <p className="ask-hint">{W.source} {TODO_MOVE_SOURCES.map((url, index) => <a key={url} href={url} rel="noopener">{`[${index + 1}]`}</a>)}</p>
      <h2>{W.limitsTitle}</h2>
      <p>{W.limits}</p>
      <h2>{W.questionsTitle}</h2>
      {W.questions.map(([question, answer]) => <div key={question}><h3>{question}</h3><p>{answer}</p></div>)}
      <p><Link href={sharedHomePath(lang)} prefetch={false}>{LIST_WORDS_BY_LANG[lang].metaTitle}</Link></p>
      {lang === "en" && <p><Link href={PLANNER_SHARE_PATH} prefetch={false}>{PLANNER_SHARE.title}</Link></p>}
    </article>
    <p className="ask-quiet">{W.trademark}</p>
  </div>;
}
