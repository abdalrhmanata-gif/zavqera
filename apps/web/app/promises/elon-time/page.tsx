import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "../../../lib/guides";
import { ELON_CHECKED, ELON_LABELS as L, elonSummary } from "../../../lib/elon-time.mjs";
import { sharePicture } from "../../../lib/share-cards";

// Elon Time: part of the Promise Tracker. Every word and number is in
// lib/elon-time.mjs; multipliers of promises not delivered yet grow daily,
// so the page is rebuilt once a day.

export const revalidate = 86400;

export const metadata: Metadata = {
  title: { absolute: `${L.metaTitle} · Zavqera` },
  description: L.metaDescription,
  alternates: { canonical: "/promises/elon-time" },
  openGraph: { title: L.title, description: L.metaDescription, url: `${SITE_URL}/promises/elon-time`, type: "article", siteName: "ZAVQERA", locale: "en", images: sharePicture("/promises/elon-time") },
  twitter: { card: "summary_large_image", title: L.title, description: L.metaDescription },
};

const times = (value: number) => `${value}×`;

export default function ElonTimePage() {
  const s = elonSummary(new Date());
  const schema = {
    "@context": "https://schema.org",
    "@type": "Dataset",
      license: "https://creativecommons.org/licenses/by/4.0/",
    name: L.metaTitle,
    description: L.metaDescription,
    url: `${SITE_URL}/promises/elon-time`,
    dateModified: ELON_CHECKED,
    creator: { "@type": "Organization", name: "ZAVQERA", url: SITE_URL },
    isBasedOn: s.rows.flatMap((row) => row.sources.map(([, href]) => href)),
  };
  return <article className="guide-page data-page promise-page" lang="en" dir="ltr">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <header className="guide-header">
      <p className="eyebrow">{L.eyebrow}</p>
      <h1 className="guide-title">{L.title}</h1>
      <p className="guide-lead">{L.lead}</p>
      <p className="best-disclosure">{L.method}</p>
      <p className="guide-meta">{L.checked} <time dateTime={ELON_CHECKED}>{ELON_CHECKED}</time></p>
    </header>

    <section className="best-section" aria-labelledby="elon-key">
      <h2 id="elon-key">{L.keyTitle}</h2>
      <div className="data-key">
        <p className="data-key-item"><strong>{times(s.median)}</strong><span>{L.medianText(s)}</span></p>
        <p className="data-key-item"><strong>{s.onTime}</strong><span>{L.onTimeText(s)}</span></p>
        <p className="data-key-item"><strong>{s.notDelivered}</strong><span>{L.notDeliveredText(s)}</span></p>
      </div>
    </section>

    <section className="best-section">
      <h2>{L.tableTitle}</h2>
      <div className="best-table-wrap" tabIndex={0}>
        <table className="best-table data-table elon-table">
          <thead><tr>{L.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
          <tbody>{s.rows.map((row) => <tr key={row.id} id={row.id}>
            <th scope="row">{row.company}: {row.title}</th>
            <td className="elon-x"><strong>{row.multiplier === null ? L.state.not_due : times(row.multiplier)}</strong><br /><small>{L.state[row.state as keyof typeof L.state]}{row.state === "not_delivered" ? ` ${L.growing}` : ""}</small></td>
            <td>{row.saidLabel}</td>
            <td>{row.promised}</td>
            <td>{row.outcome}<br /><small>{row.sources.map(([label, href], index) => <span key={href}>{index > 0 ? " · " : ""}<a href={href} rel="noopener">{label}</a></span>)}</small></td>
          </tr>)}</tbody>
        </table>
      </div>
    </section>

    <section className="best-section">
      <h2>{L.fairTitle}</h2>
      {L.fair.map((line) => <p key={line}>{line}</p>)}
    </section>

    <section className="best-section best-verdict">
      <div className="best-cta">
        <strong>{L.ctaTitle}</strong>
        <span>{L.ctaText}</span>
        <Link className="button" href={L.ctaHref}>{L.ctaButton}</Link>
      </div>
      <p><Link href="/promises">{L.backToTracker}</Link></p>
      <p>{L.corrections}</p>
    </section>
  </article>;
}
