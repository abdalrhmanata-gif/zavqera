import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "../lib/guides";
import { BEST_CHECKED, BEST_LANGUAGES, bestListBySlug, bestListPath } from "../lib/best-lists.mjs";
import { sharePicture } from "../lib/share-cards";

// A "best apps for …" page, written whole in its own language like the
// checklists. Every word and source lives in lib/best-lists.mjs.

function alternates(slug: string) {
  const languages: Record<string, string> = {};
  for (const lang of BEST_LANGUAGES) if (bestListBySlug(slug, lang)) languages[lang] = bestListPath(slug, lang);
  return languages;
}

export function bestListMetadata(slug: string, lang: string): Metadata {
  const list = bestListBySlug(slug, lang);
  if (!list) return {};
  return {
    title: { absolute: list.metaTitle },
    description: list.description,
    alternates: { canonical: bestListPath(slug, lang), languages: alternates(slug) },
    openGraph: { title: list.metaTitle, description: list.description, url: `${SITE_URL}${bestListPath(slug, lang)}`, type: "article", images: sharePicture(bestListPath(slug, lang)) },
  };
}

export function BestListArticle({ slug, lang }: { slug: string; lang: string }) {
  const list = bestListBySlug(slug, lang)!;
  const url = `${SITE_URL}${bestListPath(slug, lang)}`;
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: list.title,
      description: list.description,
      inLanguage: lang,
      dateModified: BEST_CHECKED,
      datePublished: BEST_CHECKED,
      author: { "@type": "Organization", name: "ZAVQERA", url: SITE_URL },
      publisher: { "@type": "Organization", name: "ZAVQERA", url: SITE_URL },
      mainEntityOfPage: url,
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: list.title,
      itemListElement: list.entries.map((entry, index) => ({ "@type": "ListItem", position: index + 1, name: entry.name, url: entry.url })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: list.faq.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
    },
  ];
  const other = Object.entries(alternates(slug)).filter(([code]) => code !== lang);

  return <article className="guide-page best-page" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <header className="guide-header">
      {other.length > 0 && <p className="prompt-languages">{other.map(([code, path]) => <Link key={code} href={path} hrefLang={code} lang={code}>{code === "ar" ? "العربية" : "English"}</Link>)}</p>}
      <h1 className="guide-title">{list.title}</h1>
      <p className="guide-lead">{list.intro}</p>
      <p className="best-disclosure">{list.disclosure}</p>
      <p className="guide-meta">{list.checkedLabel} <time dateTime={BEST_CHECKED}>{list.checkedOn}</time></p>
    </header>

    <section className="best-section">
      <h2>{list.criteriaTitle}</h2>
      <ul>{list.criteria.map((item) => <li key={item}>{item}</li>)}</ul>
    </section>

    <section className="best-section">
      <h2>{list.tableTitle}</h2>
      <div className="best-table-wrap" tabIndex={0}>
        <table className="best-table">
          <thead><tr>{list.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
          <tbody>{list.entries.map((entry) => <tr key={entry.name}><th scope="row">{entry.name}</th><td>{entry.bestFor}</td><td>{entry.price}</td><td>{entry.proof}</td></tr>)}</tbody>
        </table>
      </div>
    </section>

    {list.entries.map((entry, index) => (
      <section className="best-entry" key={entry.name} id={entry.name.toLowerCase().replace(/\s+/g, "-")}>
        <h2>{index + 1}. {entry.name}</h2>
        <p className="best-entry-for">{entry.bestFor}</p>
        <p>{entry.body}</p>
        <dl className="best-facts">
          <div><dt>{list.columns[2]}</dt><dd>{entry.price}</dd></div>
          <div><dt>{list.columns[3]}</dt><dd>{entry.proof}</dd></div>
        </dl>
        <p className="best-site"><a href={entry.url} rel={entry.name === "ZAVQERA" ? undefined : "nofollow noopener"}>{entry.url.replace(/^https:\/\/(www\.)?/, "")}</a></p>
      </section>
    ))}

    <section className="best-section best-verdict">
      <h2>{list.verdictTitle}</h2>
      <ul>{list.verdict.map((line) => <li key={line}>{line}</li>)}</ul>
      <div className="best-cta">
        <strong>{list.ctaTitle}</strong>
        <span>{list.ctaText}</span>
        <Link className="button" href={list.ctaHref}>{list.ctaButton}</Link>
      </div>
    </section>

    <section className="best-section">
      <h2>{list.faqTitle}</h2>
      {list.faq.map((item) => <div className="best-faq" key={item.q}><h3>{item.q}</h3><p>{item.a}</p></div>)}
    </section>

    <section className="best-section best-sources">
      <h2>{list.sourcesTitle}</h2>
      <ul>{list.entries.flatMap((entry) => entry.sources).map((source) => <li key={source}><a href={source} rel="nofollow noopener">{source}</a></li>)}</ul>
      <p className="guide-meta">{list.checkedLabel} {list.checkedOn}</p>
    </section>
  </article>;
}
