import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { cache } from "react";
import { CountView } from "../../../components/page-metrics";
import { TakeCopy } from "../../../components/shared-list-copy";
import { SharedListLanguage } from "../../../components/shared-list-language";
import { SharedListSend } from "../../../components/shared-list-send";
import { fill } from "../../../lib/i18n-core";
import { TEST_SOURCE } from "../../../lib/live-list.mjs";
import { sharePicture } from "../../../lib/share-cards";
import { SHARED_PATH, copyLink, isSharedCode } from "../../../lib/shared-list.mjs";
import { LIST_WORDS_BY_LANG, listDirection } from "../../../lib/shared-list-words/index.mjs";
import { readListCopy, readListLanguage } from "../../../lib/supabase/shared-list";

// zavqera.com/c/<code>: a list to take, not to change. It is made for posts
// and groups, but what is on it was written by somebody we do not know, so
// search engines are asked to leave it out.

export const dynamic = "force-dynamic";
export const viewport: Viewport = { themeColor: "#0b8f86", width: "device-width", initialScale: 1 };

const copyFor = cache(async (code: string) => (isSharedCode(code) ? readListCopy(code) : null));
type PageProps = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { code } = await params;
  const copy = await copyFor(code);
  const robots = { index: false, follow: false };
  if (!copy || copy === "unavailable") return { title: { absolute: "Zavqera" }, robots };
  const W = LIST_WORDS_BY_LANG[await readListLanguage(copy.lang)];
  const card = { title: copy.title, description: `${W.copyTakeText} ${W.small}` };
  return {
    title: { absolute: copy.title },
    description: card.description,
    robots,
    openGraph: { ...card, images: sharePicture(SHARED_PATH), type: "website", siteName: "ZAVQERA" },
    twitter: { card: "summary_large_image", ...card, images: sharePicture(SHARED_PATH) },
  };
}

export default async function ListCopyPage({ params }: PageProps) {
  const { code } = await params;
  const copy = await copyFor(code);
  const known = copy && copy !== "unavailable" ? copy : null;
  const lang = await readListLanguage(known?.lang);
  const W = LIST_WORDS_BY_LANG[lang];
  return <div className="container ask-page list-page" lang={lang} dir={listDirection(lang)}>
    {known && known.source !== TEST_SOURCE && <CountView path={`${SHARED_PATH}/copy-opened`} />}
    {known ? <>
      <section className="sl-list">
        <h1><bdi>{known.title}</bdi></h1>
        <p className="live-count">{fill(W.copyCount, { count: known.items.filter((item) => !item.head).length })}</p>
        <TakeCopy words={W} code={code} lang={lang} />
        <ul className="live-steps sl-items sl-look">{known.items.map((item) => (item.head
          ? <li key={item.id} className="sl-head"><h2><bdi>{item.text}</bdi></h2></li>
          : <li key={item.id}><span><bdi>{item.text}</bdi>{item.every && <small>{`↻ ${W[item.every]}`}</small>}</span></li>))}</ul>
      </section>
      <section className="ask-turn">
        <h2>{W.copySend}</h2>
        <SharedListSend words={W} link={copyLink(code)} title={known.title} say={W.copyMessage} />
      </section>
      <div className="ask-quiet">
        <p>{W.copyWho}</p>
        <p>{W.careful} <a href={`mailto:hello@zavqera.com?subject=${encodeURIComponent(`Report: copy ${code}`)}`}>{W.report}</a></p>
      </div>
    </> : <section className="ask-card">
      <h1>{copy ? W.errorUnavailable : W.goneTitle}</h1>
      {!copy && <p>{W.goneText}</p>}
      <a className="ask-main" href={SHARED_PATH}>{W.own}</a>
    </section>}
    <footer className="sl-foot">
      <Link href="/" prefetch={false} translate="no">{"ZAVQERA"}</Link>
      <SharedListLanguage lang={lang} label={W.language} />
      <Link href="/privacy#shared-lists" prefetch={false}>{W.privacy}</Link>
    </footer>
  </div>;
}
