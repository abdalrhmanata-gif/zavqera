import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "../../../lib/guides";
import { RECEIPTS, RECEIPTS_CHECKED, RECEIPTS_LABELS as L, companyReceiptNo, dueLabel, receiptFor } from "../../../lib/receipts-2027.mjs";

// The 2027 Receipts: Big Tech's dated public promises for 2027, one receipt
// per company. English on purpose; every word is in lib/receipts-2027.mjs.

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const c = (await searchParams).c;
  const one = receiptFor(Array.isArray(c) ? c[0] : c ?? "");
  const title = one ? `${one.company}'s 2027 receipt: ${one.items.length} promise${one.items.length === 1 ? "" : "s"}` : L.metaTitle;
  const image = `${SITE_URL}/promises/2027/card${one ? `?c=${one.slug}` : ""}`;
  return {
    title: { absolute: `${title} · Zavqera` },
    description: L.metaDescription,
    alternates: { canonical: "/promises/2027" },
    openGraph: { title, description: L.metaDescription, url: `${SITE_URL}/promises/2027`, type: "article", siteName: "ZAVQERA", locale: "en", images: [{ url: image, width: 1200, height: 630, alt: L.ogAlt }] },
    twitter: { card: "summary_large_image", title, description: L.metaDescription, images: [image] },
  };
}

export default function Receipts2027Page() {
  const R = L.receipt;
  const schema = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    license: "https://creativecommons.org/licenses/by/4.0/",
    name: L.metaTitle,
    description: L.metaDescription,
    url: `${SITE_URL}/promises/2027`,
    dateModified: RECEIPTS_CHECKED,
    creator: { "@type": "Organization", name: "ZAVQERA", url: SITE_URL },
  };
  return <article className="guide-page data-page receipts-page" lang="en" dir="ltr">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <header className="guide-header">
      <p className="eyebrow">{L.eyebrow}</p>
      <h1 className="guide-title">{L.title}</h1>
      <p className="guide-lead">{L.lead}</p>
      <p className="best-disclosure">{L.disclosure}</p>
      <p className="guide-meta">{L.checkedLabel} <time dateTime={RECEIPTS_CHECKED}>{RECEIPTS_CHECKED}</time></p>
    </header>

    <div className="receipts-grid">
      {RECEIPTS.map((receipt) => <section key={receipt.slug} id={receipt.slug} className="resolution-receipt company-receipt" aria-label={R.header(receipt.company)}>
        <p className="resolution-receipt-head">{R.header(receipt.company)}</p>
        <p className="resolution-receipt-no">{R.no} {companyReceiptNo(receipt.company)}</p>
        <hr />
        <ul className="company-receipt-items">{receipt.items.map((p) => <li key={p.id}>
          <strong>{p.item}</strong>
          <span className="company-receipt-due">{R.due} {dueLabel(p.due)}</span>
          <small>{L.promisedLabel}: {p.promised}</small>
          <small>{L.sourcesLabel}: {p.sources.map(([label, href], index) => <span key={href}>{index > 0 ? " · " : ""}<a href={href} rel="noopener">{label}</a></span>)}</small>
        </li>)}</ul>
        <hr />
        <dl>
          <dt>{R.total}</dt><dd>{receipt.items.length}</dd>
          <dt>{R.paid}</dt><dd>{R.paidValue(receipt.paid, receipt.items.length)}</dd>
        </dl>
        <hr />
        <p className="resolution-receipt-foot"><a href={`/promises/2027?c=${receipt.slug}#${receipt.slug}`}>{L.shareLabel}</a> · {R.footer}</p>
      </section>)}
    </div>

    <section className="best-section">
      <h2>{L.appleTitle}</h2>
      <p>{L.apple}</p>
    </section>

    <section className="best-section">
      <h2>{L.lastYearTitle}</h2>
      <p>{L.lastYear}</p>
      <p><Link href={L.lastYearLink.href}>{L.lastYearLink.text} <span aria-hidden="true">→</span></Link></p>
    </section>

    <section className="best-section best-verdict">
      <div className="best-cta">
        <strong>{L.cta.title}</strong>
        <span>{L.cta.text}</span>
        <Link className="button" href={L.cta.href}>{L.cta.button}</Link>
      </div>
    </section>

    <section className="best-section">
      <h2>{L.rulesTitle}</h2>
      <ul>{L.rules.map((line) => <li key={line}>{line}</li>)}</ul>
    </section>
  </article>;
}
