import type { Metadata } from "next";
import Link from "next/link";
import { AssignAnswer } from "../../components/assign-answer";
import { SITE_URL } from "../../lib/guides";
import { PLANNER_STEPS, PLANNER_STEPS_PATH } from "../../lib/planner-steps.mjs";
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
  return <AssignAnswer words={W}>
    <section className="best-section" id="checklist-proof">
      <h2>{W.powerTitle}</h2>
      <p>{W.powerText}</p>
      {POWER_UP_URL ? <p><a className="button" href={POWER_UP_URL}>{W.install}</a></p> : <p><strong>{W.review}</strong></p>}
      <h3>{W.boardsTitle}</h3>
      <p>{W.boardsText}</p>
      <ul>{W.boards.map((board) => <li key={board.url}><a href={board.url}><strong>{board.name}</strong></a>. {board.text}</li>)}</ul>
      {W.pictures.map((picture) => <p key={picture.src}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={picture.src} width={picture.width} height={picture.height} alt={picture.alt} loading="lazy" style={{ width: "100%", height: "auto", borderRadius: 12 }} />
      </p>)}
      <p className="goal-starter-note">{W.pictureNote}</p>
      <h3>{W.limitsTitle}</h3>
      <ul>{W.limits.map((line) => <li key={line}>{line}</li>)}</ul>
      <p><Link href={PLANNER_STEPS_PATH}>{PLANNER_STEPS.title}</Link></p>
    </section>
  </AssignAnswer>;
}
