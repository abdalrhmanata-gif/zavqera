import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "../lib/guides";
import { NEED_CHECKED, type NeedPage as Words } from "../lib/need-pages.mjs";
import { sharePicture } from "../lib/share-cards";
import { jsonLdScript } from "../lib/site-schema.mjs";
import { GoalStarter } from "./goal-starter";

export function needMetadata(W: Words): Metadata {
  return {
    title: { absolute: `${W.metaTitle} · Zavqera` },
    description: W.metaDescription,
    alternates: { canonical: W.path },
    openGraph: { title: W.metaTitle, description: W.metaDescription, url: `${SITE_URL}${W.path}`, type: "website", siteName: "ZAVQERA", locale: "en", images: sharePicture(W.path) },
    twitter: { card: "summary_large_image" },
  };
}

/** One need, answered at the top, with the tool right under it and its limits said plainly. */
export function NeedPage({ words: W }: { words: Words }) {
  const structured = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", "@id": `${SITE_URL}${W.path}`, url: `${SITE_URL}${W.path}`, name: W.title, description: W.metaDescription, dateModified: NEED_CHECKED, inLanguage: "en", about: { "@id": `${SITE_URL}/#software` } },
      { "@type": "FAQPage", mainEntity: W.questions.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) },
    ],
  };
  return <div className="container extension-page need-page" lang="en" dir="ltr">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(structured) }} />
    <section className="try-hero extension-hero">
      <h1>{W.title}</h1>
      <p className="landing-lede">{W.answer}</p>
    </section>

    <section className="best-section" id="try">
      <h2>{W.tryTitle}</h2>
      <p>{W.tryText}</p>
      <GoalStarter mode="preview" initialTab="paste" />
    </section>

    <section className="best-section">
      <h2>{W.stepsTitle}</h2>
      <ol>{W.steps.map(([name, text]) => <li key={name}><strong>{name}.</strong> {text}</li>)}</ol>
    </section>

    {W.example && <section className="best-section">
      <h2>{W.example.title}</h2>
      <div className="feature-view">
        <ul>{W.example.rows.map(([step, note, state]) => <li key={step} className={state ? `is-${state}` : undefined}><span className="feature-dot" aria-hidden="true" /><span>{step}</span><small>{note}</small></li>)}</ul>
      </div>
      <p className="goal-starter-note">{W.example.note}</p>
    </section>}

    {W.rows && W.columns && <section className="best-section">
      <h2>{W.tableTitle}</h2>
      <div className="best-table-wrap" tabIndex={0} role="region" aria-label={W.tableTitle}>
        <table className="best-table need-table">
          <thead><tr>{W.columns.map((column) => column ? <th key={column} scope="col">{column}</th> : <td key="corner" />)}</tr></thead>
          <tbody>{W.rows.map(([name, ...cells]) => <tr key={name}><th scope="row">{name}</th>{cells.map((cell, place) => <td key={W.columns?.[place + 1]}>{cell}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <p className="goal-starter-note">{W.tableNote}</p>
    </section>}

    <section className="best-section">
      <h2>{W.moreTitle}</h2>
      <ul>{W.more.map(([name, text]) => <li key={name}><strong>{name}.</strong> {text}</li>)}</ul>
      <ul>{W.links.map(([name, href]) => <li key={href}><Link href={href}>{name}</Link></li>)}</ul>
    </section>

    <section className="best-section">
      <h2>{W.limitsTitle}</h2>
      <ul>{W.limits.map((line) => <li key={line}>{line}</li>)}</ul>
    </section>

    <section className="best-section">
      <h2>{W.priceTitle}</h2>
      <p>{W.price} <Link href="/pricing">{W.priceLink}</Link></p>
    </section>

    <section className="best-section">
      <h2>{W.questionsTitle}</h2>
      {W.questions.map(([question, answer]) => <div key={question}><h3>{question}</h3><p>{answer}</p></div>)}
    </section>
  </div>;
}
