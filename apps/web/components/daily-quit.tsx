import Link from "next/link";
import { gloock } from "../app/fonts";
import { QUIT_EXAMPLES, QUIT_LABELS as L, QUIT_LIST_URL, QUIT_PROMPT } from "../lib/daily-quit.mjs";
import { dateText } from "../lib/slap-the-quit.mjs";
import { CopyRequest, PrintButton, SendDate, TurningDate } from "./daily-quit-tools";

// The page of The Daily Quit, for /quit and for a date somebody was sent.

export function DailyQuit({ friend = null }: { friend?: number | null }) {
  const [first, ...more] = QUIT_EXAMPLES;
  const paper = (item: (typeof QUIT_EXAMPLES)[number], eager = false) => (
    // eslint-disable-next-line @next/next/no-img-element -- already small and in its final size
    <img key={item.file} src={`/daily-quit/${item.file}`} width={item.width} height={item.height} alt={item.alt} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async" />
  );
  return <article className={`quit-page ${gloock.variable}`} lang="en" dir="ltr">
    <div className="quit-sheet">
      <header className="quit-mast">
        <p className="quit-name">{L.name}</p>
        <p className="quit-ears"><span>{L.earLeft}</span><span>{L.edition}</span><span>{L.earRight}</span></p>
      </header>
      <section className="quit-lead">
        <div className="quit-words">
          {friend === null
            ? <TurningDate />
            : <p className="quit-headline"><span>{dateText(friend)}:</span> {L.friendLine}</p>}
          <h1>{friend === null ? L.title : L.friendTitle}</h1>
          <p className="quit-text">{L.lead}</p>
          <PrintButton />
        </div>
        <figure className="quit-front">{paper(first, true)}<figcaption>{L.founder}</figcaption></figure>
      </section>
      <section className="quit-more" aria-labelledby="quit-examples">
        <h2 id="quit-examples">{L.examplesTitle}</h2>
        <p>{L.examplesNote}</p>
        <div className="quit-papers">{more.map((item) => paper(item))}</div>
      </section>
      <div className="quit-columns">
        <section aria-labelledby="quit-date">
          <h2 id="quit-date">{L.dateTitle}</h2>
          <p>{L.dateLead}</p>
          <SendDate />
        </section>
        <section aria-labelledby="quit-wrong">
          <h2 id="quit-wrong">{L.wrongTitle}</h2>
          <p>{L.wrongText}</p>
          <p><Link className="quit-link" href="/who-quits-first" prefetch={false}>{L.wrongLink}</Link></p>
          <p>{L.listText}</p>
          {/* A full page load: the list page reads the address once, when it opens. */}
          <p><a className="quit-link" href={QUIT_LIST_URL}>{L.listLink}</a></p>
        </section>
      </div>
      <section className="quit-request" aria-labelledby="quit-request">
        <h2 id="quit-request">{L.requestTitle}</h2>
        <blockquote>{QUIT_PROMPT.split("\n\n").map((part) => <p key={part}>{part}</p>)}</blockquote>
        <CopyRequest />
        <ul>{L.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>
      </section>
      <p className="quit-small">{L.privacy} {L.notOpenAi}</p>
    </div>
  </article>;
}
