import type { Metadata } from "next";
import Link from "next/link";
import { DATA_HUB, DATA_HUB_PATH } from "../lib/data-hub.mjs";
import { SITE_URL } from "../lib/guides";
import { DATA_CSV_PATH, SMILEFJES, SMILEFJES_DOWNLOADED, SMILEFJES_SOURCES, dataReportBy, dataReportPath, dataReports } from "../lib/data-reports.mjs";
import { sharePicture } from "../lib/share-cards";

// A data report: numbers worked out from open public data, with the method,
// the limits and the source next to them. Every word lives in
// lib/data-reports.mjs; this file only lays it out.

function languages(slugs: boolean) {
  return Object.fromEntries(dataReports.map((report) => [report.lang, slugs ? dataReportPath(report) : `${SITE_URL}${dataReportPath(report)}`]));
}

export function dataReportMetadata(lang: string, slug: string): Metadata {
  const report = dataReportBy(lang, slug);
  if (!report) return {};
  const path = dataReportPath(report);
  return {
    title: { absolute: report.metaTitle },
    description: report.metaDescription,
    alternates: { canonical: path, languages: languages(true) },
    openGraph: { title: report.title, description: report.metaDescription, url: `${SITE_URL}${path}`, type: "article", siteName: "ZAVQERA", locale: lang === "nb" ? "nb_NO" : "en", images: sharePicture(path) },
    twitter: { card: "summary_large_image", title: report.title, description: report.metaDescription },
  };
}

const pct = (lang: string, n: number) => (lang === "nb" ? `${String(n).replace(".", ",")} %` : `${n}%`);
const int = (lang: string, n: number) => n.toLocaleString(lang === "nb" ? "nb-NO" : "en-US").replace(/ /g, " ");

function Bar({ value, max }: { value: number; max: number }) {
  return <span className="data-bar" aria-hidden="true"><span style={{ width: `${Math.max(2, (value / max) * 100)}%` }} /></span>;
}

export function DataReportArticle({ lang, slug }: { lang: string; slug: string }) {
  const report = dataReportBy(lang, slug)!;
  const url = `${SITE_URL}${dataReportPath(report)}`;
  const s = report.sections;
  const maxTown = Math.max(...SMILEFJES.byTown.map((row) => row[2]));
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: report.title,
      description: report.metaDescription,
      inLanguage: lang,
      datePublished: SMILEFJES_DOWNLOADED,
      dateModified: SMILEFJES_DOWNLOADED,
      author: { "@type": "Organization", name: "ZAVQERA", url: SITE_URL },
      publisher: { "@type": "Organization", name: "ZAVQERA", url: SITE_URL },
      mainEntityOfPage: url,
      isBasedOn: SMILEFJES_SOURCES.data,
    },
    {
      "@context": "https://schema.org",
      "@type": "Dataset",
      name: report.title,
      description: report.metaDescription,
      url,
      license: SMILEFJES_SOURCES.license,
      creator: { "@type": "Organization", name: "ZAVQERA", url: SITE_URL },
      isBasedOn: SMILEFJES_SOURCES.data,
      temporalCoverage: "2016-01-01/2026-11-17",
      spatialCoverage: { "@type": "Place", name: "Norway" },
      distribution: [{ "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `${SITE_URL}${DATA_CSV_PATH}` }],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: lang,
      mainEntity: report.faq.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
    },
  ];
  const other = dataReports.filter((item) => item.lang !== lang);

  return <article className="guide-page data-page" lang={lang} dir="ltr">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <header className="guide-header">
      <p className="prompt-languages">{other.map((item) => <Link key={item.lang} href={dataReportPath(item)} hrefLang={item.lang} lang={item.lang}>{item.lang === "nb" ? "Norsk" : "English"}</Link>)}</p>
      <p className="eyebrow">{report.eyebrow}</p>
      <h1 className="guide-title">{report.title}</h1>
      {report.lead.map((line) => <p className="guide-lead" key={line}>{line}</p>)}
      <p className="best-disclosure">{report.disclosure}</p>
      <p className="guide-meta">{report.updatedLabel} <time dateTime={SMILEFJES_DOWNLOADED}>{SMILEFJES_DOWNLOADED}</time></p>
    </header>

    <section className="best-section" aria-labelledby="data-key">
      <h2 id="data-key">{report.keyTitle}</h2>
      <div className="data-key">{report.key.map((item) => <p className="data-key-item" key={item.text}><strong>{item.figure}</strong><span>{item.text}</span></p>)}</div>
    </section>

    <section className="best-section" aria-labelledby="data-towns">
      <h2 id="data-towns">{s.towns.title}</h2>
      {s.towns.text!.map((line) => <p key={line}>{line}</p>)}
      <div className="best-table-wrap" tabIndex={0}>
        <table className="best-table data-table">
          <thead><tr>{s.towns.columns!.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
          <tbody>{SMILEFJES.byTown.map(([town, n, bad]) => <tr key={town}><th scope="row">{town}</th><td>{int(lang, n)}</td><td><span className="data-value">{pct(lang, bad)}</span><Bar value={bad} max={maxTown} /></td></tr>)}</tbody>
        </table>
      </div>
      <h3>{s.oslo.title}</h3>
      <div className="best-table-wrap" tabIndex={0}>
        <table className="best-table data-table">
          <thead><tr>{s.oslo.columns!.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
          <tbody>{SMILEFJES.osloByYear.map(([year, n, oslo, rest]) => <tr key={year}><th scope="row">{year}</th><td>{int(lang, n)}</td><td>{pct(lang, oslo)}</td><td>{pct(lang, rest)}</td></tr>)}</tbody>
        </table>
      </div>
    </section>

    <section className="best-section" aria-labelledby="data-causes">
      <h2 id="data-causes">{s.causes.title}</h2>
      {s.causes.text!.map((line) => <p key={line}>{line}</p>)}
      <div className="best-table-wrap" tabIndex={0}>
        <table className="best-table data-table">
          <thead><tr>{s.causes.columns!.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
          <tbody>{SMILEFJES.causes.map(([key, share]) => <tr key={key}><th scope="row">{s.causes.labels![key]}</th><td><span className="data-value">{pct(lang, share)}</span><Bar value={share} max={100} /></td></tr>)}</tbody>
        </table>
      </div>
    </section>

    <section className="best-section" aria-labelledby="data-repeat">
      <h2 id="data-repeat">{s.repeat.title}</h2>
      {s.repeat.text!.map((line) => <p key={line}>{line}</p>)}
    </section>

    <section className="best-section" aria-labelledby="data-trend">
      <h2 id="data-trend">{s.trend.title}</h2>
      {s.trend.text!.map((line) => <p key={line}>{line}</p>)}
      <div className="best-table-wrap" tabIndex={0}>
        <table className="best-table data-table">
          <thead><tr>{s.trend.columns!.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
          <tbody>{SMILEFJES.byYear.map(([year, n, bad, sad]) => <tr key={year}><th scope="row">{year}</th><td>{int(lang, n)}</td><td><span className="data-value">{pct(lang, bad)}</span><Bar value={bad} max={30} /></td><td>{pct(lang, sad)}</td></tr>)}</tbody>
        </table>
      </div>
    </section>

    <section className="best-section best-verdict">
      <h2>{report.meaningTitle}</h2>
      {report.meaning.map((line) => <p key={line}>{line}</p>)}
      <div className="best-cta">
        <strong>{report.ctaTitle}</strong>
        <span>{report.ctaText}</span>
        <Link className="button" href={report.ctaHref}>{report.ctaButton}</Link>
      </div>
    </section>

    <section className="best-section">
      <h2>{report.methodTitle}</h2>
      <ul>{report.method.map((line) => <li key={line}>{line}</li>)}</ul>
    </section>

    <section className="best-section">
      <h2>{report.reuseTitle}</h2>
      <p>{report.reuse}</p>
      <p><a href={DATA_CSV_PATH} download>{report.csvLabel}</a></p>
    </section>

    <section className="best-section">
      <h2>{report.faqTitle}</h2>
      {report.faq.map((item) => <div className="best-faq" key={item.q}><h3>{item.q}</h3><p>{item.a}</p></div>)}
    </section>

    <section className="best-section best-sources">
      <h2>{report.sourcesTitle}</h2>
      <ul>{Object.entries(SMILEFJES_SOURCES).map(([key, href]) => <li key={key}><a href={href} rel="noopener">{report.sourceLabels[key]}</a></li>)}</ul>
      {report.lang === "en" && <p><Link href={DATA_HUB_PATH} prefetch={false}>{DATA_HUB.all}</Link></p>}
    </section>
  </article>;
}
