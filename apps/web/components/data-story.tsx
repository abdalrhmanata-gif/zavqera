import type { Metadata } from "next";
import Link from "next/link";
import { DATA_HUB, DATA_HUB_PATH } from "../lib/data-hub.mjs";
import { SITE_URL } from "../lib/guides";
import { STORIES_CHECKED, STORY_LABELS as L, dataStoryBySlug } from "../lib/data-stories.mjs";
import { sharePicture } from "../lib/share-cards";

// A US data report. Every word and number lives in lib/data-stories.mjs;
// this file only lays it out, in the same classes as the smilefjes report.

export function dataStoryMetadata(slug: string): Metadata {
  const story = dataStoryBySlug(slug);
  if (!story) return {};
  const path = `/data/${story.slug}`;
  return {
    title: { absolute: `${story.metaTitle} · Zavqera` },
    description: story.metaDescription,
    alternates: { canonical: path },
    openGraph: { title: story.title, description: story.metaDescription, url: `${SITE_URL}${path}`, type: "article", siteName: "ZAVQERA", locale: "en", images: sharePicture(path) },
    twitter: { card: "summary_large_image", title: story.title, description: story.metaDescription },
  };
}

export function DataStoryArticle({ slug }: { slug: string }) {
  const story = dataStoryBySlug(slug)!;
  const url = `${SITE_URL}/data/${story.slug}`;
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: story.title,
      description: story.metaDescription,
      inLanguage: "en",
      datePublished: STORIES_CHECKED,
      dateModified: STORIES_CHECKED,
      author: { "@type": "Organization", name: "ZAVQERA", url: SITE_URL },
      publisher: { "@type": "Organization", name: "ZAVQERA", url: SITE_URL },
      mainEntityOfPage: url,
      isBasedOn: story.sources.map(([, href]) => href),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: "en",
      mainEntity: story.faq.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
    },
  ];

  return <article className="guide-page data-page" lang="en" dir="ltr">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <header className="guide-header">
      <p className="eyebrow">{story.eyebrow}</p>
      <h1 className="guide-title">{story.title}</h1>
      {story.lead.map((line) => <p className="guide-lead" key={line}>{line}</p>)}
      <p className="best-disclosure">{story.disclosure}</p>
      <p className="guide-meta">{story.checkedLabel} <time dateTime={STORIES_CHECKED}>{STORIES_CHECKED}</time></p>
    </header>

    <section className="best-section" aria-labelledby="story-key">
      <h2 id="story-key">{L.key}</h2>
      <div className="data-key">{story.key.map((item) => <p className="data-key-item" key={item.text}><strong>{item.figure}</strong><span>{item.text}</span></p>)}</div>
    </section>

    {story.sections.map((section) => (
      <section className="best-section" key={section.title}>
        <h2>{section.title}</h2>
        {section.text?.map((line) => <p key={line}>{line}</p>)}
        {section.table && <div className="best-table-wrap" tabIndex={0}>
          <table className="best-table data-table">
            <thead><tr>{section.table.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
            <tbody>{section.table.rows.map((row) => <tr key={row.join("|")}><th scope="row">{row[0]}</th>{row.slice(1).map((cell, index) => <td key={index}>{cell}</td>)}</tr>)}</tbody>
          </table>
        </div>}
        {section.after?.map((line) => <p key={line}>{line}</p>)}
      </section>
    ))}

    <section className="best-section best-verdict">
      <h2>{story.meaningTitle}</h2>
      {story.meaning.map((line) => <p key={line}>{line}</p>)}
      <div className="best-cta">
        <strong>{story.cta.title}</strong>
        <span>{story.cta.text}</span>
        <Link className="button" href={story.cta.href}>{story.cta.button}</Link>
      </div>
    </section>

    <section className="best-section">
      <h2>{L.method}</h2>
      <ul>{story.method.map((line) => <li key={line}>{line}</li>)}</ul>
    </section>

    <section className="best-section">
      <h2>{L.reuseTitle}</h2>
      <p>{L.reuse}</p>
    </section>

    <section className="best-section">
      <h2>{L.faq}</h2>
      {story.faq.map((item) => <div className="best-faq" key={item.q}><h3>{item.q}</h3><p>{item.a}</p></div>)}
    </section>

    <section className="best-section best-sources">
      <h2>{L.sources}</h2>
      <ul>{story.sources.map(([label, href]) => <li key={href}><a href={href} rel="noopener">{label}</a></li>)}</ul>
      <p><Link href={DATA_HUB_PATH} prefetch={false}>{DATA_HUB.all}</Link></p>
    </section>
  </article>;
}
