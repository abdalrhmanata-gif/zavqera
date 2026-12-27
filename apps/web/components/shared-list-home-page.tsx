import type { Metadata } from "next";
import Link from "next/link";
import { bestListBySlug, bestListPath } from "../lib/best-lists.mjs";
import { SITE_URL } from "../lib/guides";
import { sharePicture } from "../lib/share-cards";
import { recipeButtonPath } from "../lib/link-tools.mjs";
import { RECIPE_BUTTON_WORDS, type RecipeButtonLanguage } from "../lib/recipe-button-words.mjs";
import { LIST_QUESTIONS } from "../lib/shared-list-questions.mjs";
import { isSupportedLanguage } from "../lib/i18n-core";
import { LIST_LANGUAGE_NAMES } from "../lib/shared-list-names.mjs";
import { SHARED_LANGUAGES, SHARED_PATH, sharedHomePath } from "../lib/shared-list.mjs";
import { READY_PATH, READY_WORDS } from "../lib/ready-lists.mjs";
import { LIST_WORDS_BY_LANG, listDirection, type ListLanguage } from "../lib/shared-list-words/index.mjs";
import { TODO_MOVE_LANGUAGES, TODO_MOVE_WORDS, todoMovePath } from "../lib/todo-move/index.mjs";
import { LinkToolQuestions, LinkToolSchema, MoreLinkTools } from "./link-tool-parts";
import { PageLanguages } from "./page-languages";
import { SharedListChatGpt } from "./shared-list-chatgpt";
import { SharedListMaker } from "./shared-list-maker";

// Make a list, send one link, everybody is in. /shared-list answers in the
// reader's language; /<language>/shared-list always speaks that one, because
// a search engine reads an address once and has no language of its own.

const NO_SIGN_UP_LISTS = "shared-lists-no-sign-up";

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
  return <div className="container ask-page list-maker-page" lang={lang} dir={listDirection(lang)}>
    <LinkToolSchema url={`${SITE_URL}${path}`} name={W.metaTitle} description={W.metaDescription} lang={lang} languages={Object.keys(LIST_WORDS_BY_LANG)} questions={questions.all} category="LifestyleApplication" />
    <header className="ask-head move-head">
      <h1>{W.title}</h1>
      <p>{W.lead}</p>
      <p className="ask-hint">{W.small} {W.saved}</p>
    </header>
    <SharedListMaker words={W} lang={lang} via="web" />
    <SharedListChatGpt words={W} />
    <LinkToolQuestions title={questions.title} questions={questions.all} />
    {isSupportedLanguage(lang) && <MoreLinkTools lang={lang} here={SHARED_PATH} />}
    <div className="ask-quiet">
      <p>{W.whoSees}</p>
      <p><Link href={todoMovePath(move)} prefetch={false} hrefLang={move} lang={move}>{TODO_MOVE_WORDS[move].title}</Link></p>
      {lang === "en" && <p><Link href={READY_PATH} prefetch={false}>{READY_WORDS.fromList}</Link></p>}
      {lang === "en" && <p><Link href={bestListPath(NO_SIGN_UP_LISTS)} prefetch={false}>{bestListBySlug(NO_SIGN_UP_LISTS)?.title}</Link></p>}
      {lang in RECIPE_BUTTON_WORDS && <p><Link href={recipeButtonPath(lang)} prefetch={false}>{RECIPE_BUTTON_WORDS[lang as RecipeButtonLanguage].fromList}</Link></p>}
      <PageLanguages label={W.language} current={lang} keep="list" items={Object.entries(LIST_LANGUAGE_NAMES).map(([item, name]) => ({ lang: item, name, href: sharedHomePath(item) }))} />
    </div>
  </div>;
}
