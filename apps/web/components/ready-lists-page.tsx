import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "../lib/guides";
import { fill } from "../lib/i18n-core";
import { READY_LISTS, READY_PATH, READY_WORDS as T, readyCount, readyItems, readyListPath } from "../lib/ready-lists.mjs";
import type { ReadyList, ReadyPage } from "../lib/ready-lists.mjs";
import { sharePicture } from "../lib/share-cards";
import { SHARED_PATH } from "../lib/shared-list.mjs";
import { LIST_WORDS_BY_LANG } from "../lib/shared-list-words/index.mjs";
import { jsonLdScript } from "../lib/site-schema.mjs";
import { LinkToolQuestions } from "./link-tool-parts";
import { ReadyListButton } from "./ready-list-button";

// Lists to take: /ready-lists with all of them, and a page for each that
// comes back every week. The words are in lib/ready-lists.mjs.

const W = LIST_WORDS_BY_LANG.en;
const BUTTON = { take: W.copyTake, working: W.working, errorFull: W.errorFull, errorLink: W.errorLink, errorBusy: W.errorBusy, errorUnavailable: W.errorUnavailable };

function metadataOf(path: string, title: string, description: string): Metadata {
  return {
    title: { absolute: `${title} · Zavqera` },
    description,
    alternates: { canonical: path },
    openGraph: { title, description, images: sharePicture(path), url: `${SITE_URL}${path}`, type: "website", siteName: "ZAVQERA", locale: "en" },
    twitter: { card: "summary_large_image", title, description, images: sharePicture(path) },
  };
}
export const readyHubMetadata = () => metadataOf(READY_PATH, T.metaTitle, T.metaDescription);
export const readyPageMetadata = (list: ReadyList & { page: ReadyPage }) => metadataOf(readyListPath(list), list.page.metaTitle, list.page.metaDescription);

function Items({ list }: { list: ReadyList }) {
  return <>{list.sections.map(({ name, every, items }) => <section key={name} className="ready-part">
    <h3>{name}</h3>
    <ul>{items.map((item) => {
      const { text, every: own = every } = typeof item === "string" ? { text: item } : item;
      return <li key={text}>{text}{own && own !== every && <small>{` ↻ ${W[own]}`}</small>}</li>;
    })}</ul>
  </section>)}</>;
}

function Schema({ data }: { data: Record<string, unknown>[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript({ "@context": "https://schema.org", "@graph": data }) }} />;
}

export function ReadyHubPage() {
  return <div className="container ask-page list-maker-page" lang="en" dir="ltr">
    <Schema data={[{ "@type": "ItemList", name: T.title, itemListElement: READY_LISTS.map((list, index) => ({ "@type": "ListItem", position: index + 1, name: list.title, url: `${SITE_URL}${readyListPath(list)}` })) }]} />
    <header className="ask-head move-head">
      <h1>{T.title}</h1>
      <p>{T.lead}</p>
      <p className="ask-hint">{W.small}</p>
    </header>
    <ul className="ready-cards">{READY_LISTS.map((list) => <li key={list.slug} id={list.slug}>
      <h2>{list.page ? <Link href={readyListPath(list)} prefetch={false}>{list.title}</Link> : list.title}</h2>
      <p>{list.text}</p>
      <ReadyListButton title={list.title} items={readyItems(list)} words={BUTTON} second />
      <details><summary>{fill(T.all, { count: readyCount(list) })}</summary><Items list={list} /></details>
    </li>)}</ul>
    <section className="move-text">
      <h2>{T.none}</h2>
      <p><Link href={SHARED_PATH} prefetch={false}>{T.own}</Link></p>
      <p><Link href="/checklists" prefetch={false}>{T.work}</Link></p>
      <p><Link href="/checklists/short-stay-turnover-cleaning-checklist" prefetch={false}>{T.turnover}</Link></p>
    </section>
    <div className="ask-quiet"><p>{T.whoSees}</p></div>
  </div>;
}

export function ReadyListPage({ list }: { list: ReadyList & { page: ReadyPage } }) {
  const { page } = list;
  const address = `${SITE_URL}${readyListPath(list)}`;
  const items = readyItems(list);
  const button = <ReadyListButton title={list.title} items={items} words={BUTTON} />;
  const first = items.some((item) => item.every) ? <ReadyListButton title={list.title} items={items} words={BUTTON} names={{ label: T.names, example: W.turnsExample }} /> : button;
  return <div className="container ask-page list-maker-page" lang="en" dir="ltr">
    <Schema data={[
      { "@type": "ItemList", name: list.title, url: address, numberOfItems: readyCount(list), itemListElement: readyItems(list).filter((item) => !item.head).map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.text })) },
      { "@type": "FAQPage", inLanguage: "en", mainEntity: page.questions.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) },
      { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: T.title, item: `${SITE_URL}${READY_PATH}` }, { "@type": "ListItem", position: 2, name: list.title, item: address }] },
    ]} />
    <header className="ask-head move-head">
      <h1>{page.title}</h1>
      <p>{page.lead}</p>
    </header>
    <div className="sl-finish">{first}<p>{W.copyTakeText} {W.small}</p></div>
    <section className="move-text">
      <h2>{fill(T.list, { count: readyCount(list) })}</h2>
      <Items list={list} />
    </section>
    {page.parts.map(({ title, points }) => <section key={title} className="move-text">
      <h2>{title}</h2>
      <ul>{points.map((point) => <li key={point}>{point}</li>)}</ul>
    </section>)}
    <LinkToolQuestions title={T.questions} questions={page.questions} />
    <div className="sl-finish">{button}</div>
    <nav className="more-tools" aria-label={T.more}>
      <h2>{T.more}</h2>
      <ul>{READY_LISTS.filter((other) => other.slug !== list.slug).map((other) => <li key={other.slug}><Link href={readyListPath(other)} prefetch={false}><b>{other.title}</b><span>{other.text}</span></Link></li>)}</ul>
    </nav>
    <div className="ask-quiet"><p>{T.whoSees}</p></div>
  </div>;
}
