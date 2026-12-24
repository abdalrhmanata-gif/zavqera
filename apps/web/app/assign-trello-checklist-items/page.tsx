import type { Metadata } from "next";
import { SITE_URL } from "../../lib/guides";
import { sharePicture } from "../../lib/share-cards";
import { POWER_UP_URL, TRELLO_FREE as W, TRELLO_FREE_PATH } from "../../lib/trello-free.mjs";

// English on purpose, like the question it answers. The words and the date the
// facts were read are in lib/trello-free.mjs.

export const metadata: Metadata = {
  title: { absolute: `${W.metaTitle} · Zavqera` },
  description: W.metaDescription,
  alternates: { canonical: TRELLO_FREE_PATH },
  openGraph: { title: W.metaTitle, description: W.metaDescription, url: `${SITE_URL}${TRELLO_FREE_PATH}`, type: "article", siteName: "ZAVQERA", locale: "en", images: sharePicture(TRELLO_FREE_PATH) },
};

export default function TrelloFreePage() {
  return <div className="container extension-page" lang="en" dir="ltr">
    <section className="try-hero extension-hero">
      <h1>{W.title}</h1>
      <p className="landing-lede">{W.answer}</p>
      <p className="goal-starter-note">{W.checked}</p>
    </section>

    <section className="best-section">
      <h2>{W.waysTitle}</h2>
      <ol>{W.ways.map(([name, text]) => <li key={name}><strong>{name}.</strong> {text}</li>)}</ol>
    </section>

    <section className="best-section">
      <h2>{W.compareTitle}</h2>
      <div className="best-table-wrap" tabIndex={0} role="region" aria-label={W.compareTitle}>
        <table className="best-table">
          <thead><tr>{W.columns.map((column) => column ? <th key={column} scope="col">{column}</th> : <td key="corner" />)}</tr></thead>
          <tbody>{W.rows.map(([name, ...cells]) => <tr key={name}><th scope="row">{name}</th>{cells.map((cell, place) => <td key={W.columns[place + 1]}>{cell}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </section>

    <section className="best-section" id="checklist-proof">
      <h2>{W.powerTitle}</h2>
      <p>{W.powerText}</p>
      {POWER_UP_URL ? <p><a className="button" href={POWER_UP_URL}>{W.install}</a></p> : <p><strong>{W.review}</strong></p>}
      {W.pictures.map((picture) => <p key={picture.src}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={picture.src} width={picture.width} height={picture.height} alt={picture.alt} loading="lazy" style={{ width: "100%", height: "auto", borderRadius: 12 }} />
      </p>)}
      <p className="goal-starter-note">{W.pictureNote}</p>
      <h3>{W.limitsTitle}</h3>
      <ul>{W.limits.map((line) => <li key={line}>{line}</li>)}</ul>
    </section>

    <section className="best-section">
      <h2>{W.payTitle}</h2>
      <p>{W.pay}</p>
    </section>

    <section className="best-section">
      <h2>{W.questionsTitle}</h2>
      {W.questions.map(([question, answer]) => <div key={question}><h3>{question}</h3><p>{answer}</p></div>)}
    </section>

    <section className="best-section">
      <h2>{W.sourcesTitle}</h2>
      <ul>{W.sources.map(([name, url]) => <li key={url}><a href={url} rel="noopener">{name}</a></li>)}</ul>
      <p className="goal-starter-note">{W.trademark}</p>
    </section>
  </div>;
}
