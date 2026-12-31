import type { Metadata } from "next";
import Link from "next/link";
import { ResolutionChatGpt } from "../../components/resolution-chatgpt";
import { ResolutionTool } from "../../components/resolution-tool";
import { SITE_URL } from "../../lib/guides";
import { RESOLUTION_KINDS, RESOLUTION_LABELS as L, isKind } from "../../lib/resolutions.mjs";

// Resolution Receipts: a New Year's resolution in, a 12-month plan with proof
// and a shareable receipt out. English on purpose; every word is in lib/resolutions.mjs.

export const metadata: Metadata = {
  title: { absolute: `${L.metaTitle} · Zavqera` },
  description: L.metaDescription,
  alternates: { canonical: "/resolutions" },
  openGraph: { title: L.metaTitle, description: L.metaDescription, url: `${SITE_URL}/resolutions`, type: "website", siteName: "ZAVQERA", locale: "en" },
  twitter: { card: "summary_large_image", title: L.metaTitle, description: L.metaDescription },
};

// ?k=<kind> opens the tool with that goal type chosen (used by the Pinterest pins).
export default async function ResolutionsPage({ searchParams }: { searchParams: Promise<{ k?: string | string[] }> }) {
  const { k } = await searchParams;
  const kind = Array.isArray(k) ? k[0] : k;
  const initial = kind && isKind(kind) ? { goal: "", kind, name: "" } : null;
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: L.metaTitle,
    description: L.metaDescription,
    url: `${SITE_URL}/resolutions`,
    applicationCategory: "LifestyleApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    creator: { "@type": "Organization", name: "ZAVQERA", url: SITE_URL },
  };
  return <article className="guide-page data-page resolution-page" lang="en" dir="ltr">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <header className="guide-header">
      <p className="eyebrow">{L.eyebrow}</p>
      <h1 className="guide-title">{L.title}</h1>
      <p className="guide-lead">{L.lead}</p>
    </header>

    <ResolutionTool initial={initial} />

    <ResolutionChatGpt />

    <section className="best-section">
      <h2>{L.companyTitle}</h2>
      <p>{L.company} <Link href="/who-quits-first" prefetch={false}>{L.companyLink}</Link></p>
    </section>

    <section className="best-section">
      <h2>{L.whyTitle}</h2>
      <ul>{L.why.map((line) => <li key={line}>{line}</li>)}</ul>
    </section>

    <section className="best-section">
      <h2>{L.quitterTitle}</h2>
      <p>{L.quitter}</p>
    </section>

    <section className="best-section">
      <h2>{L.kindsTitle}</h2>
      <ul>{RESOLUTION_KINDS.map((kind) => <li key={kind.id}><strong>{kind.label}</strong>: {kind.example}</li>)}</ul>
    </section>
  </article>;
}
