import type { ReactNode } from "react";
import type { AssignAnswer as Words } from "../lib/trello-free.mjs";

/** "Can I give a checklist item its own person in X?": the answer, the ways, the table; `children` is our own part, and `tool` a tool worth meeting before the reading. */
export function AssignAnswer({ words: W, tool, children }: { words: Words; tool?: ReactNode; children: ReactNode }) {
  return <div className="container extension-page" lang="en" dir="ltr">
    <section className="try-hero extension-hero">
      <h1>{W.title}</h1>
      <p className="landing-lede">{W.answer}</p>
      <p className="goal-starter-note">{W.checked}</p>
    </section>

    {tool}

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

    {children}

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
