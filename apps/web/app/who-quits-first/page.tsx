import type { Metadata } from "next";
import Link from "next/link";
import { ResolutionChatGpt } from "../../components/resolution-chatgpt";
import { QuitsJoin } from "../../components/quits-join";
import { SITE_URL } from "../../lib/guides";
import { readQuitTotals } from "../../lib/supabase/quits";
import { QUITS_LABELS as L, QUITS_PATH, TOTALS_FROM } from "../../lib/who-quits-first.mjs";

// The resolution game's front page. English only for now; every word is in
// lib/who-quits-first.mjs.

export const dynamic = "force-dynamic";

const image = { url: `${SITE_URL}${QUITS_PATH}/card`, width: 1200, height: 630, alt: L.metaDescription };

export const metadata: Metadata = {
  title: { absolute: L.metaTitle },
  description: L.metaDescription,
  alternates: { canonical: QUITS_PATH },
  openGraph: { title: L.metaTitle, description: L.metaDescription, url: `${SITE_URL}${QUITS_PATH}`, type: "website", siteName: "ZAVQERA", locale: "en", images: [image] },
  twitter: { card: "summary_large_image", title: L.metaTitle, description: L.metaDescription, images: [image.url] },
};

export default async function WhoQuitsFirstPage() {
  const totals = await readQuitTotals();
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: L.title,
    description: L.metaDescription,
    url: `${SITE_URL}${QUITS_PATH}`,
    inLanguage: "en",
    applicationCategory: "GameApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    creator: { "@type": "Organization", name: "ZAVQERA", url: SITE_URL },
  };
  return <article className="guide-page quits-page" lang="en" dir="ltr">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <header className="quits-head">
      <h1>{L.title}</h1>
      <p>{L.lead}</p>
      <p className="quits-quiet">{L.small}</p>
      {totals && totals.joined >= TOTALS_FROM && <p className="quits-totals">{L.totals(totals.joined, totals.stillIn)}</p>}
    </header>
    <QuitsJoin />
    <section>
      <h2>{L.rulesTitle}</h2>
      <ul>{L.rules.map((line) => <li key={line}>{line}</li>)}</ul>
    </section>
    <section>
      <h2>{L.questionsTitle}</h2>
      {L.questions.map(([question, answer]) => <div key={question}><h3>{question}</h3><p>{answer}</p></div>)}
    </section>
    <section>
      <h2>{L.privacyTitle}</h2>
      <p>{L.privacy}</p>
    </section>
    <section>
      <h2>{L.planTitle}</h2>
      <p>{L.planText} <Link href="/resolutions" prefetch={false}>{L.planLink}</Link></p>
    </section>
    <ResolutionChatGpt />
  </article>;
}
