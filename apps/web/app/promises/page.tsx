import type { Metadata } from "next";
import Link from "next/link";
import { PromiseTracker } from "../../components/promise-tracker";
import { SITE_URL } from "../../lib/guides";
import { PROMISES_CHECKED, PROMISE_LABELS as L, trackedPromises, verdict2026 } from "../../lib/promises.mjs";
import { ELON_LABELS } from "../../lib/elon-time.mjs";
import { RECEIPTS_LABELS } from "../../lib/receipts-2027.mjs";
import { sharePicture } from "../../lib/share-cards";

// The Promise Tracker: dated public promises and what happened to them.
// English on purpose, like the US data reports; every word is in lib/promises.mjs.

export const metadata: Metadata = {
  title: { absolute: `${L.metaTitle} · Zavqera` },
  description: L.metaDescription,
  alternates: { canonical: "/promises" },
  openGraph: { title: L.title, description: L.metaDescription, url: `${SITE_URL}/promises`, type: "website", siteName: "ZAVQERA", locale: "en", images: sharePicture("/promises") },
  twitter: { card: "summary_large_image", title: L.title, description: L.metaDescription },
};

export default function PromisesPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Dataset",
      license: "https://creativecommons.org/licenses/by/4.0/",
    name: L.metaTitle,
    description: L.metaDescription,
    url: `${SITE_URL}/promises`,
    dateModified: PROMISES_CHECKED,
    creator: { "@type": "Organization", name: "ZAVQERA", url: SITE_URL },
    isBasedOn: trackedPromises.flatMap((entry) => entry.sources.map(([, href]) => href)),
  };
  const verdict = verdict2026();
  return <article className="guide-page data-page promise-page" lang="en" dir="ltr">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <header className="guide-header">
      <p className="eyebrow">{L.eyebrow}</p>
      <h1 className="guide-title">{L.title}</h1>
      {L.lead.map((line) => <p className="guide-lead" key={line}>{line}</p>)}
      <p className="best-disclosure">{L.method}</p>
      <p className="guide-meta">{L.checked} <time dateTime={PROMISES_CHECKED}>{PROMISES_CHECKED}</time></p>
      <p><Link href="/promises/2027">{RECEIPTS_LABELS.promisesLink}</Link></p>
      <p><Link href="/promises/elon-time">{ELON_LABELS.trackerLink}</Link></p>
    </header>

    <section className="best-section">
      <h2>{L.verdictTitle}</h2>
      <p>{L.verdictText(verdict)}</p>
      <ul>
        {verdict.map((entry) => <li key={entry.id}><a href={`#${entry.id}`}><strong>{entry.company}:</strong> {entry.title}</a>. {L.status[entry.status]}. {entry.outcome}</li>)}
      </ul>
      <p>{L.verdictFair}</p>
    </section>

    <PromiseTracker />

    <section className="best-section promise-lesson">
      <h2>{L.lessonTitle}</h2>
      <p>{L.lesson}</p>
      <Link className="button" href={L.ctaHref}>{L.ctaButton}</Link>
    </section>

    <section className="best-section">
      <h2>{L.correctionsTitle}</h2>
      <p>{L.corrections}</p>
      <p>{L.suggest}</p>
    </section>
  </article>;
}
