import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "../../../lib/guides";
import { LEADERBOARD, LEADERBOARD_CHECKED, LEADERBOARD_LABELS as L, LEADERBOARD_UNRANKED } from "../../../lib/deadline-leaderboard.mjs";

// The Deadline Leaderboard: well-known open-source projects ranked by how
// often their milestones closed on time. English on purpose, like the study;
// every word and number is in lib/deadline-leaderboard.mjs.

export const metadata: Metadata = {
  title: { absolute: `${L.metaTitle} · Zavqera` },
  description: L.metaDescription,
  alternates: { canonical: "/deadlines/leaderboard" },
  openGraph: { title: L.metaTitle, description: L.metaDescription, url: `${SITE_URL}/deadlines/leaderboard`, type: "article", siteName: "ZAVQERA", locale: "en" },
  twitter: { card: "summary_large_image", title: L.metaTitle, description: L.metaDescription },
};

export default function DeadlineLeaderboardPage() {
  const url = `${SITE_URL}/deadlines/leaderboard`;
  const schema = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    license: "https://creativecommons.org/licenses/by/4.0/",
    name: L.eyebrow,
    description: L.metaDescription,
    url,
    dateModified: LEADERBOARD_CHECKED,
    creator: { "@type": "Organization", name: "ZAVQERA", url: SITE_URL },
    isBasedOn: "https://docs.github.com/en/rest/issues/milestones",
  };

  return <article className="guide-page data-page deadline-page" lang="en" dir="ltr">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <header className="guide-header">
      <p className="eyebrow">{L.eyebrow}</p>
      <h1 className="guide-title">{L.title}</h1>
      {L.lead.map((line) => <p className="guide-lead" key={line}>{line}</p>)}
      <p className="best-disclosure">{L.disclosure}</p>
      <p className="guide-meta">{L.checkedLabel} <time dateTime={LEADERBOARD_CHECKED}>{LEADERBOARD_CHECKED}</time> · <Link href={L.studyLink.href}>{L.studyLink.text}</Link></p>
    </header>

    <section className="best-section" aria-labelledby="leaderboard-key">
      <h2 id="leaderboard-key">{L.keyTitle}</h2>
      <div className="data-key">{L.key.map((item) => <p className="data-key-item" key={item.figure}><strong>{item.figure}</strong><span>{item.text}</span></p>)}</div>
    </section>

    <section className="best-section" aria-labelledby="leaderboard-table">
      <h2 id="leaderboard-table">{L.tableTitle}</h2>
      <p>{L.tableText}</p>
      <div className="best-table-wrap" tabIndex={0}>
        <table className="best-table data-table">
          <thead><tr>{L.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
          <tbody>{LEADERBOARD.map((row, index) => <tr key={row.repo}>
            <td>{index + 1}</td>
            <th scope="row"><a href={`https://github.com/${row.repo}/milestones?state=closed`} rel="noopener">{row.repo}</a></th>
            <td>{row.scored}</td>
            <td><strong>{row.onTimePct}%</strong> ({row.onTime})</td>
            <td>{row.late}</td>
            <td>{row.medianLateDays === null ? "–" : row.medianLateDays === 0 ? L.lessThanOne : row.medianLateDays}</td>
            <td>{row.openWithWork + row.doneNotClosed}</td>
            <td><Link href={L.recheckHref(row.repo)}>{L.recheck}</Link></td>
          </tr>)}</tbody>
        </table>
      </div>
    </section>

    <section className="best-section">
      <h2>{L.fairTitle}</h2>
      <ul>{L.fair.map((line) => <li key={line}>{line}</li>)}</ul>
    </section>

    {LEADERBOARD_UNRANKED.length > 0 && <section className="best-section">
      <h2>{L.unrankedTitle}</h2>
      <p>{L.unrankedText}</p>
      <p>{LEADERBOARD_UNRANKED.join(" · ")}</p>
    </section>}

    <section className="best-section">
      <h2>{L.missingTitle}</h2>
      <p>{L.missingText}</p>
      <p className="deadline-actions">
        <Link className="button" href={L.missingCheck.href}>{L.missingCheck.button}</Link>{" "}
        <a className="button button-quiet" href={L.missingAction.href} rel="noopener">{L.missingAction.button}</a>
      </p>
    </section>

    <section className="best-section best-verdict">
      <div className="best-cta">
        <strong>{L.cta.title}</strong>
        <span>{L.cta.text}</span>
        <Link className="button" href={L.cta.href}>{L.cta.button}</Link>
      </div>
    </section>

    <section className="best-section">
      <h2>{L.methodTitle}</h2>
      <ul>{L.method.map((line) => <li key={line}>{line}</li>)}</ul>
    </section>

    <section className="best-section">
      <h2>{L.reuseTitle}</h2>
      <p>{L.reuse}</p>
    </section>

    <section className="best-section best-sources">
      <h2>{L.sourcesTitle}</h2>
      <ul>{L.sources.map(([label, href]) => <li key={href}><a href={href} rel="noopener">{label}</a></li>)}</ul>
    </section>
  </article>;
}
