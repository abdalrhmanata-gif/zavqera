import type { Metadata } from "next";
import Link from "next/link";
import { AssignAnswer } from "../../components/assign-answer";
import { SheetImportTool } from "../../components/sheet-import-tool";
import { SITE_URL } from "../../lib/guides";
import { PLANNER_SHARE, PLANNER_SHARE_PATH } from "../../lib/planner-share.mjs";
import { PLANNER_STEPS as W, PLANNER_STEPS_PATH } from "../../lib/planner-steps.mjs";
import { sharePicture } from "../../lib/share-cards";
import { TODO_MOVE_WORDS, todoMovePath } from "../../lib/todo-move/index.mjs";
import { TRELLO_FREE, TRELLO_FREE_PATH } from "../../lib/trello-free.mjs";

// English on purpose, like the question it answers. The words and the date the
// facts were read are in lib/planner-steps.mjs.

export const metadata: Metadata = {
  title: { absolute: `${W.metaTitle} · Zavqera` },
  description: W.metaDescription,
  alternates: { canonical: PLANNER_STEPS_PATH },
  openGraph: { title: W.metaTitle, description: W.metaDescription, url: `${SITE_URL}${PLANNER_STEPS_PATH}`, type: "article", siteName: "ZAVQERA", locale: "en", images: sharePicture(PLANNER_STEPS_PATH) },
};

export default function PlannerStepsPage() {
  return <AssignAnswer words={W}>
    <section className="best-section" id="try">
      <h2>{W.toolTitle}</h2>
      <p>{W.toolText}</p>
      <SheetImportTool />
    </section>
    <section className="best-section" id="to-do">
      <h2>{W.todoTitle}</h2>
      <ul>{W.todo.map((line) => <li key={line}>{line}</li>)}</ul>
      <p><Link href={todoMovePath("en")}>{TODO_MOVE_WORDS.en.title}</Link></p>
      <p><Link href={PLANNER_SHARE_PATH}>{PLANNER_SHARE.title}</Link></p>
      <p><Link href={TRELLO_FREE_PATH}>{TRELLO_FREE.title}</Link></p>
    </section>
  </AssignAnswer>;
}
