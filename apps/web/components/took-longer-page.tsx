import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "../lib/guides";
import { TOOK_LONGER_LABELS, TOOK_LONGER_LANGUAGES, tookLongerPath } from "../lib/took-longer.mjs";
import type { GameLanguage } from "../lib/took-longer.mjs";
import { TookLongerGame } from "./took-longer-game";

// The page around the daily game, shared by /took-longer and /ar/took-longer.

export function tookLongerMetadata(lang: GameLanguage): Metadata {
  const L = TOOK_LONGER_LABELS[lang];
  const image = { url: `${SITE_URL}/took-longer/card`, width: 1200, height: 630, alt: TOOK_LONGER_LABELS.en.metaDescription };
  return {
    title: { absolute: L.metaTitle },
    description: L.metaDescription,
    alternates: { canonical: tookLongerPath(lang), languages: { ...Object.fromEntries(TOOK_LONGER_LANGUAGES.map((code) => [code, tookLongerPath(code)])), "x-default": tookLongerPath("en") } },
    openGraph: { title: L.metaTitle, description: L.metaDescription, url: `${SITE_URL}${tookLongerPath(lang)}`, type: "website", siteName: "ZAVQERA", locale: lang, images: [image] },
    twitter: { card: "summary_large_image", title: L.metaTitle, description: L.metaDescription, images: [image.url] },
  };
}

export function TookLongerPage({ lang }: { lang: GameLanguage }) {
  const L = TOOK_LONGER_LABELS[lang];
  const other: GameLanguage = lang === "ar" ? "en" : "ar";
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: L.title,
    description: L.metaDescription,
    url: `${SITE_URL}${tookLongerPath(lang)}`,
    inLanguage: lang,
    applicationCategory: "GameApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    creator: { "@type": "Organization", name: "ZAVQERA", url: SITE_URL },
  };
  return <article className="guide-page took-longer-page" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <header className="took-longer-head">
      <h1>{L.title}</h1>
      <Link href={tookLongerPath(other)} hrefLang={other} lang={other} prefetch={false}>{L.other}</Link>
    </header>
    <TookLongerGame lang={lang} />
  </article>;
}
