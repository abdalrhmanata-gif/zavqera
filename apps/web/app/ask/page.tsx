import type { Metadata } from "next";
import { AskForm } from "../../components/ask-form";
import { ASK_PATH, ASK_WORDS as W } from "../../lib/ask.mjs";
import { SITE_URL } from "../../lib/guides";
import { getTranslate } from "../../lib/i18n-server";

// One request, one link, one answer. Every word is in lib/ask.mjs and, for
// the other languages, in lib/i18n-tables.

const image = { url: `${SITE_URL}${ASK_PATH}/card`, width: 1200, height: 630, alt: W.metaTitle };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  const title = t(W.metaTitle);
  const description = t(W.metaDescription);
  return {
    title: { absolute: `${title} · Zavqera` },
    description,
    alternates: { canonical: ASK_PATH },
    openGraph: { title, description, url: `${SITE_URL}${ASK_PATH}`, type: "website", siteName: "ZAVQERA", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

export default async function AskPage() {
  const t = await getTranslate();
  return <div className="container ask-page">
    <header className="ask-head">
      <h1>{t(W.title)}</h1>
      <p>{t(W.lead)}</p>
      <p className="ask-hint">{t(W.small)}</p>
    </header>
    <AskForm />
    <p className="ask-quiet">{t(W.whoSees)}</p>
  </div>;
}
