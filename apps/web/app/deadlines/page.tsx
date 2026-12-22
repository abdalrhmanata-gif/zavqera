import type { Metadata } from "next";
import Link from "next/link";
import { DeadlineChecker } from "../../components/deadline-checker";
import { SITE_URL } from "../../lib/guides";
import { DEADLINE_CHECKED, DEADLINE_CSV, DEADLINE_LABELS as L, DEADLINE_STUDY as S } from "../../lib/deadline-study.mjs";

// The Deadline Study: how often public GitHub milestones are met, with a
// "check your repository" tool and a README badge. English on purpose, like
// the US data reports; every word and number is in lib/deadline-study.mjs.

export const metadata: Metadata = {
  title: { absolute: `${L.metaTitle} · Zavqera` },
  description: L.metaDescription,
  alternates: { canonical: "/deadlines" },
  openGraph: { title: L.metaTitle, description: L.metaDescription, url: `${SITE_URL}/deadlines`, type: "article", siteName: "ZAVQERA", locale: "en" },
  twitter: { card: "summary_large_image", title: L.metaTitle, description: L.metaDescription },
};

const n = (value: number) => value.toLocaleString("en-US");
const pct = (value: number) => `${value}%`;

function Table({ columns, rows }: { columns: string[]; rows: Array<Array<string | number>> }) {
  return <div className="best-table-wrap" tabIndex={0}>
    <table className="best-table data-table">
      <thead><tr>{columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
      <tbody>{rows.map((row) => <tr key={String(row[0])}><th scope="row">{row[0]}</th>{row.slice(1).map((cell, index) => <td key={index}>{cell}</td>)}</tr>)}</tbody>
    </table>
  </div>;
}

function Bars({ rows }: { rows: Array<[string, number]> }) {
  const max = Math.max(...rows.map(([, value]) => value));
  return <div className="deadline-bars" aria-hidden="true">
    {rows.map(([label, value]) => <div className="deadline-bar" key={label}>
      <span className="deadline-bar-label">{label.slice(0, 3)}</span>
      <span className="deadline-bar-track"><span className="deadline-bar-fill" style={{ width: `${(100 * value) / max}%` }} /></span>
      <span className="deadline-bar-value">{pct(value)}</span>
    </div>)}
  </div>;
}

export default function DeadlinesPage() {
  const url = `${SITE_URL}/deadlines`;
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Dataset",
      license: "https://creativecommons.org/licenses/by/4.0/",
      name: L.eyebrow,
      description: L.metaDescription,
      url,
      dateModified: DEADLINE_CHECKED,
      creator: { "@type": "Organization", name: "ZAVQERA", url: SITE_URL },
      distribution: { "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `${SITE_URL}${DEADLINE_CSV}` },
      isBasedOn: "https://docs.github.com/en/rest/issues/milestones",
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: "en",
      mainEntity: L.faq.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
    },
  ];

  return <article className="guide-page data-page deadline-page" lang="en" dir="ltr">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <header className="guide-header">
      <p className="eyebrow">{L.eyebrow}</p>
      <h1 className="guide-title">{L.title}</h1>
      {L.lead.map((line) => <p className="guide-lead" key={line}>{line}</p>)}
      <p className="best-disclosure">{L.disclosure}</p>
      <p className="guide-meta">{L.checkedLabel} <time dateTime={DEADLINE_CHECKED}>{DEADLINE_CHECKED}</time></p>
      <p className="best-disclosure"><Link href={L.leaderboardLink.href}>{L.leaderboardLink.text}</Link></p>
    </header>

    <section className="best-section" aria-labelledby="deadline-key">
      <h2 id="deadline-key">{L.keyTitle}</h2>
      <div className="data-key">{L.key.map((item) => <p className="data-key-item" key={item.figure}><strong>{item.figure}</strong><span>{item.text}</span></p>)}</div>
    </section>

    <DeadlineChecker />

    <section className="best-section">
      <h2>{L.action.title}</h2>
      <p>{L.action.text}</p>
      <a className="button button-quiet" href={L.action.href} rel="noopener">{L.action.button}</a>
    </section>

    <section className="best-section">
      <h2>{L.weekdayTitle}</h2>
      <p>{L.weekdayText}</p>
      <Bars rows={S.byWeekday.map(([day, , share]) => [day, share])} />
      <Table columns={L.weekdayColumns} rows={S.byWeekday.map(([day, count, share]) => [day, n(count), pct(share)])} />
    </section>

    <section className="best-section">
      <h2>{L.kindTitle}</h2>
      <p>{L.kindText}</p>
      <Table columns={L.kindColumns} rows={S.byKind.map(([kind, count, share, open]) => [kind, n(count), pct(share), pct(open)])} />
    </section>

    <section className="best-section">
      <h2>{L.sizeTitle}</h2>
      <p>{L.sizeText}</p>
      <Table columns={L.sizeColumns} rows={S.bySize.map(([size, count, share]) => [size, n(count), pct(share)])} />
    </section>

    <section className="best-section">
      <h2>{L.yearTitle}</h2>
      <p>{L.yearText}</p>
      <Table columns={L.yearColumns} rows={S.byYear.map(([year, count, share]) => [year, n(count), pct(share)])} />
    </section>

    <section className="best-section best-verdict">
      <h2>{L.meaningTitle}</h2>
      {L.meaning.map((line) => <p key={line}>{line}</p>)}
      <div className="best-cta">
        <strong>{L.cta.title}</strong>
        <span>{L.cta.text}</span>
        <Link className="button" href={L.cta.href}>{L.cta.button}</Link>
      </div>
    </section>

    <section className="best-section">
      <h2>{L.methodTitle}</h2>
      <ul>{L.method.map((line) => <li key={line}>{line}</li>)}</ul>
      <p>{L.related}</p>
    </section>

    <section className="best-section">
      <h2>{L.dataTitle}</h2>
      <p>{L.data}</p>
      <a className="button button-quiet" href={DEADLINE_CSV} download>{L.dataButton}</a>
    </section>

    <section className="best-section">
      <h2>{L.reuseTitle}</h2>
      <p>{L.reuse}</p>
    </section>

    <section className="best-section">
      <h2>{L.faqTitle}</h2>
      {L.faq.map((item) => <div className="best-faq" key={item.q}><h3>{item.q}</h3><p>{item.a}</p></div>)}
    </section>

    <section className="best-section best-sources">
      <h2>{L.sourcesTitle}</h2>
      <ul>{L.sources.map(([label, href]) => <li key={href}><a href={href} rel="noopener">{label}</a></li>)}</ul>
    </section>
  </article>;
}
