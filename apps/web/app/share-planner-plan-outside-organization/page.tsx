import type { Metadata } from "next";
import Link from "next/link";
import { AssignAnswer } from "../../components/assign-answer";
import { SharedListMaker } from "../../components/shared-list-maker";
import { SITE_URL } from "../../lib/guides";
import { PLANNER_SHARE as W, PLANNER_SHARE_PATH } from "../../lib/planner-share.mjs";
import { PLANNER_STEPS, PLANNER_STEPS_PATH } from "../../lib/planner-steps.mjs";
import { sharePicture } from "../../lib/share-cards";
import { LIST_WORDS_BY_LANG } from "../../lib/shared-list-words/index.mjs";
import { TODO_MOVE_WORDS, todoMovePath } from "../../lib/todo-move/index.mjs";

// English on purpose, like the question it answers. The words and the date the
// facts were read are in lib/planner-share.mjs.

export const metadata: Metadata = {
  title: { absolute: `${W.metaTitle} · Zavqera` },
  description: W.metaDescription,
  alternates: { canonical: PLANNER_SHARE_PATH },
  openGraph: { title: W.metaTitle, description: W.metaDescription, url: `${SITE_URL}${PLANNER_SHARE_PATH}`, type: "article", siteName: "ZAVQERA", locale: "en", images: sharePicture(PLANNER_SHARE_PATH) },
};

const tool = <section className="best-section ask-page list-maker-page" id="try">
  <h2>{W.toolTitle}</h2>
  <p>{W.toolText}</p>
  <SharedListMaker words={LIST_WORDS_BY_LANG.en} lang="en" via="planner" />
</section>;

export default function PlannerSharePage() {
  return <AssignAnswer words={W} tool={tool}>
    <p className="best-section move-text">
      <Link href={PLANNER_STEPS_PATH} prefetch={false}>{PLANNER_STEPS.title}</Link><br />
      <Link href={todoMovePath("en")} prefetch={false}>{TODO_MOVE_WORDS.en.title}</Link>
    </p>
  </AssignAnswer>;
}
