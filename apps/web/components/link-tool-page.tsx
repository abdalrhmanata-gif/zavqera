import type { Metadata } from "next";
import Link from "next/link";
import { ASK_ADDON, ASK_PATH, ASK_WORDS } from "../lib/ask.mjs";
import { SITE_URL } from "../lib/guides";
import { SUPPORTED_LANGUAGES, translate, type AppLanguage } from "../lib/i18n";
import { LINK_TOOL_LANGUAGES, linkToolPath } from "../lib/link-tools.mjs";
import { LINK_TOOL_WORDS } from "../lib/link-tool-words.mjs";
import { LIST_PATH, LIST_WORDS } from "../lib/live-list.mjs";
import { sharePicture } from "../lib/share-cards";
import { LIST_LANGUAGE_NAMES } from "../lib/shared-list-names.mjs";
import { AskForm } from "./ask-form";
import { AskGmailButton } from "./ask-gmail-button";
import { LinkToolQuestions, LinkToolSchema, MoreLinkTools } from "./link-tool-parts";
import { LiveListForm } from "./live-list-form";
import { PageLanguage } from "./localized-text";
import { PageLanguages } from "./page-languages";

// The shared checklist and "send someone a task". The plain address answers
// in the reader's language; /<language>/… always speaks that one.

export type LinkTool = "list" | "ask";
const PATHS = { list: LIST_PATH, ask: ASK_PATH } as const;

export const linkToolAlternates = (path: string) => ({
  ...Object.fromEntries(["en", ...LINK_TOOL_LANGUAGES].map((lang) => [lang, `${SITE_URL}${linkToolPath(path, lang)}`])),
  "x-default": `${SITE_URL}${path}`,
});

export function linkToolMetadata(tool: LinkTool, lang: AppLanguage, address = linkToolPath(PATHS[tool], lang)): Metadata {
  const { metaTitle: title, metaDescription: description } = LINK_TOOL_WORDS[lang][tool];
  // The plain /ask has a picture of its own, with the three buttons on it.
  const pictures = address === ASK_PATH ? [{ url: `${SITE_URL}${ASK_PATH}/card`, width: 1200, height: 630, alt: title }] : sharePicture(address);
  return {
    title: { absolute: `${title} · Zavqera` },
    description,
    alternates: { canonical: address, languages: linkToolAlternates(PATHS[tool]) },
    openGraph: { title, description, url: `${SITE_URL}${address}`, type: "website", siteName: "ZAVQERA", locale: lang, images: pictures },
    twitter: { card: "summary_large_image", title, description, images: pictures },
  };
}

export function LinkToolPage({ tool, lang, address = linkToolPath(PATHS[tool], lang) }: { tool: LinkTool; lang: AppLanguage; address?: string }) {
  const L = LINK_TOOL_WORDS[lang];
  const words = L[tool];
  const W = tool === "list" ? LIST_WORDS : ASK_WORDS;
  const t = (en: string) => translate(en, lang);
  return <div className="container ask-page link-tool-page" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
    <LinkToolSchema url={`${SITE_URL}${address}`} name={words.metaTitle} description={words.metaDescription} lang={lang} languages={SUPPORTED_LANGUAGES} questions={words.all} category="BusinessApplication" />
    <header className="ask-head move-head">
      <h1>{words.title}</h1>
      <p>{t(W.lead)}</p>
      <p className="ask-hint">{t(W.small)}</p>
    </header>
    <PageLanguage lang={lang}>{tool === "list" ? <LiveListForm /> : <AskForm />}</PageLanguage>
    {tool === "ask" && <section id="gmail" className="ask-gmail">
      <h2>{t(ASK_WORDS.gmailTitle)}</h2>
      <p><bdi lang="en">{ASK_ADDON.name}</bdi></p>
      <p>{t(ASK_WORDS.gmailText)}</p>
      <PageLanguage lang={lang}><AskGmailButton className="ask-main" /></PageLanguage>
      <p><Link href={ASK_ADDON.privacy} prefetch={false}>{t(ASK_WORDS.gmailPrivacy)}</Link></p>
    </section>}
    <LinkToolQuestions title={L.questions} questions={words.all} />
    <MoreLinkTools lang={lang} here={PATHS[tool]} />
    <div className="ask-quiet">
      <p>{t(W.whoSees)}</p>
      <PageLanguages label={L.language} current={lang} keep="site" items={SUPPORTED_LANGUAGES.map((item) => ({ lang: item, name: LIST_LANGUAGE_NAMES[item], href: linkToolPath(PATHS[tool], item) }))} />
    </div>
  </div>;
}
