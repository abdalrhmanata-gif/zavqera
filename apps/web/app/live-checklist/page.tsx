import type { Metadata } from "next";
import { LiveListForm } from "../../components/live-list-form";
import { SITE_URL } from "../../lib/guides";
import { getTranslate } from "../../lib/i18n-server";
import { LIST_PATH, LIST_WORDS as W } from "../../lib/live-list.mjs";
import { sharePicture } from "../../lib/share-cards";

// Make a list, send one link, everybody ticks. Every word is in
// lib/live-list.mjs and, for the other languages, in lib/i18n-tables.

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  const title = t(W.metaTitle);
  const description = t(W.metaDescription);
  return {
    title: { absolute: `${title} · Zavqera` },
    description,
    alternates: { canonical: LIST_PATH },
    openGraph: { title, description, url: `${SITE_URL}${LIST_PATH}`, type: "website", siteName: "ZAVQERA", images: sharePicture(LIST_PATH) },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function LiveChecklistPage() {
  const t = await getTranslate();
  return <div className="container ask-page">
    <header className="ask-head">
      <h1>{t(W.title)}</h1>
      <p>{t(W.lead)}</p>
      <p className="ask-hint">{t(W.small)}</p>
    </header>
    <LiveListForm />
    <p className="ask-quiet">{t(W.whoSees)}</p>
  </div>;
}
