import type { Metadata } from "next";
import Link from "next/link";
import { ResolutionReceipt } from "../../../components/resolution-receipt";
import { SITE_URL } from "../../../lib/guides";
import { RESOLUTION_LABELS as L, readReceipt, receiptQuery, resolutionPlan } from "../../../lib/resolutions.mjs";

// A shared Resolution Receipt. Everything comes from the link itself; nothing
// is stored. Not indexed: these are people's own words.

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const receipt = readReceipt(await searchParams);
  const title = receipt ? `${L.sharedTitle(receipt.name)}: ${receipt.goal}` : L.metaTitle;
  const image = receipt ? `${SITE_URL}/resolutions/card?${receiptQuery(receipt)}` : `${SITE_URL}/resolutions/card`;
  return {
    title: { absolute: `${title} · Zavqera` },
    description: L.sharedLead,
    robots: { index: false, follow: true },
    alternates: { canonical: "/resolutions" },
    openGraph: { title, description: L.sharedLead, type: "website", siteName: "ZAVQERA", images: [{ url: image, width: 1200, height: 630, alt: L.ogAlt }] },
    twitter: { card: "summary_large_image", title, description: L.sharedLead, images: [image] },
  };
}

export default async function SharedResolutionPage({ searchParams }: Props) {
  const receipt = readReceipt(await searchParams);
  return <article className="guide-page data-page resolution-page" lang="en" dir="ltr">
    <header className="guide-header">
      <p className="eyebrow">{L.eyebrow}</p>
      <h1 className="guide-title">{receipt ? L.sharedTitle(receipt.name) : L.title}</h1>
      <p className="guide-lead">{receipt ? L.sharedLead : L.lead}</p>
    </header>
    {receipt && <div className="resolution-result">
      <ResolutionReceipt receipt={receipt} />
      <h2>{L.planTitle}</h2>
      <div className="best-table-wrap" tabIndex={0}>
        <table className="best-table data-table">
          <thead><tr>{L.planColumns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
          <tbody>{resolutionPlan(receipt.kind).map((row) => <tr key={row.due}><th scope="row">{row.month}</th><td>{row.step}</td><td>{row.proof}</td></tr>)}</tbody>
        </table>
      </div>
    </div>}
    <p><Link className="button" href="/resolutions">{L.makeYours} <span aria-hidden="true">→</span></Link></p>
  </article>;
}
