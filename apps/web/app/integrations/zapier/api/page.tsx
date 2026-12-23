import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "../../../../lib/guides";
import { sharePicture } from "../../../../lib/share-cards";
import { ZAPIER_API_DOCS as D } from "../../../../lib/zapier-api-docs.mjs";

// The API documentation Zapier's review asks for: every endpoint of
// /api/zapier. English on purpose, like the data reports; every word is in
// lib/zapier-api-docs.mjs, where a test keeps it equal to the real API.

export const metadata: Metadata = {
  title: { absolute: `${D.metaTitle} · Zavqera` },
  description: D.metaDescription,
  alternates: { canonical: D.path },
  openGraph: { title: D.metaTitle, description: D.metaDescription, url: `${SITE_URL}${D.path}`, type: "article", siteName: "ZAVQERA", locale: "en", images: sharePicture(D.path) },
};

const LABELS = D.labels;

function Table({ columns, rows }: { columns: string[]; rows: string[][] }) {
  return <div className="best-table-wrap" tabIndex={0}>
    <table className="best-table data-table">
      <thead><tr>{columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
      <tbody>{rows.map((row) => <tr key={row[0]}><th scope="row">{row[0]}</th>{row.slice(1).map((cell, index) => <td key={index}>{cell}</td>)}</tr>)}</tbody>
    </table>
  </div>;
}

function Code({ children }: { children: string }) {
  return <pre className="api-code" tabIndex={0}><code>{children}</code></pre>;
}

const List = ({ items }: { items: readonly string[] }) => <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>;

export default function ZapierApiPage() {
  return <article className="guide-page data-page" lang="en" dir="ltr">
    <header className="guide-header">
      <p className="eyebrow"><Link href="/integrations/zapier">{LABELS.back}</Link></p>
      <h1 className="guide-title">{D.title}</h1>
      <p className="guide-lead">{D.lead}</p>
    </header>

    <section className="best-section"><h2>{LABELS.start}</h2><List items={D.basics} /></section>
    <section className="best-section"><h2>{LABELS.auth}</h2><List items={D.auth} /><Table columns={LABELS.authColumns} rows={D.authUrls} /></section>
    <section className="best-section"><h2>{LABELS.request}</h2><Code>{D.request}</Code></section>

    <section className="best-section">
      <h2>{LABELS.endpoints}</h2>
      {D.endpoints.map((endpoint) => <section key={endpoint.action} id={endpoint.action} className="api-endpoint">
        <h3>{endpoint.title}</h3>
        <p><code>{`${endpoint.method} /api/zapier/${endpoint.action}`}</code></p>
        <p>{endpoint.text}</p>
        <p className="guide-meta">{`${LABELS.used} ${endpoint.used}`}</p>
        {endpoint.fields.length > 0 && <Table columns={LABELS.fieldColumns} rows={endpoint.fields} />}
        {endpoint.example === null
          ? <p>{LABELS.answerIs} <a href="#mission-object">{LABELS.missionLink}</a></p>
          : <><p>{LABELS.answer}</p><Code>{endpoint.example}</Code></>}
      </section>)}
    </section>

    <section className="best-section" id="mission-object"><h2>{LABELS.mission}</h2><Code>{D.missionExample}</Code><List items={D.missionNotes} /></section>
    <section className="best-section"><h2>{LABELS.errors}</h2><p>{D.errorsIntro}</p><Code>{D.errorExample}</Code><Table columns={LABELS.errorColumns} rows={D.errors} /></section>
    <section className="best-section"><h2>{LABELS.support}</h2><p>{D.limits}</p><p><a href={`mailto:${D.support}`}>{D.support}</a></p></section>
  </article>;
}
