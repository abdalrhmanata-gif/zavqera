import type { Metadata } from "next";
import Link from "next/link";
import { DATA_HUB as H, DATA_HUB_ENTRIES, DATA_HUB_PATH } from "../../lib/data-hub.mjs";
import { SITE_URL } from "../../lib/guides";
import { sharePicture } from "../../lib/share-cards";
import { jsonLdScript } from "../../lib/site-schema.mjs";

// All our data reports on one page; the words are in lib/data-hub.mjs.

export const metadata: Metadata = {
  title: { absolute: `${H.metaTitle} · Zavqera` },
  description: H.description,
  alternates: { canonical: DATA_HUB_PATH },
  openGraph: { title: H.title, description: H.description, url: `${SITE_URL}${DATA_HUB_PATH}`, type: "website", siteName: "ZAVQERA", locale: "en", images: sharePicture(DATA_HUB_PATH) },
  twitter: { card: "summary_large_image", title: H.title, description: H.description },
};

export default function DataHubPage() {
  const structured = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: H.title,
    description: H.description,
    url: `${SITE_URL}${DATA_HUB_PATH}`,
    inLanguage: "en",
    publisher: { "@type": "Organization", name: "ZAVQERA", url: SITE_URL },
    hasPart: DATA_HUB_ENTRIES.map((entry) => ({ "@type": "Article", headline: entry.title, url: `${SITE_URL}${entry.href}` })),
  };
  return <article className="guide-page data-page" lang="en" dir="ltr">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(structured) }} />
    <header className="guide-header">
      <p className="eyebrow">{H.eyebrow}</p>
      <h1 className="guide-title">{H.title}</h1>
      <p className="guide-lead">{H.lead}</p>
    </header>
    <ul className="data-list">
      {DATA_HUB_ENTRIES.map((entry) => <li key={entry.href}><Link href={entry.href} prefetch={false}>
        <b>{entry.title}</b>
        <strong>{entry.figure}</strong>
        <small>{entry.text}</small>
      </Link></li>)}
    </ul>
    <section className="best-section">
      <h2>{H.reuseTitle}</h2>
      <p>{H.reuse}</p>
      <p>{H.ask} <a href={`mailto:${H.contact}`}>{H.contact}</a>.</p>
      <p>{H.more} <Link href="/promises" prefetch={false}>{H.promises}</Link>.</p>
    </section>
  </article>;
}
