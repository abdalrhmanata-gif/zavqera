import type { Metadata } from "next";
import Link from "next/link";
import { LocalizedText } from "../../components/localized-text";
import { RaciTool } from "../../components/raci-tool";
import { getTranslate } from "../../lib/i18n-server";
import { sharePicture } from "../../lib/share-cards";

// A free RACI matrix generator that checks the rule that matters most:
// exactly one Accountable person per task.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  const title = t("Free RACI matrix generator: one owner for every task · Zavqera");
  const description = t("Build a RACI matrix in minutes: list the tasks and the people, press the cells to set R, A, C or I, and see at once which tasks have no owner or two. Print it or download it for Excel. Free, no account.");
  return { title, description, alternates: { canonical: "/raci-matrix-generator" }, openGraph: { title, description, type: "website", images: sharePicture("/raci-matrix-generator") }, twitter: { card: "summary_large_image" } };
}

export default async function RaciPage() {
  await getTranslate();
  return <div className="container extension-page">
    <section className="try-hero extension-hero work-report-hero">
      <p className="eyebrow"><LocalizedText en="Free tool" /></p>
      <h1><LocalizedText en="A RACI matrix that shows where ownership is missing." /></h1>
      <p className="landing-lede"><LocalizedText en="List the tasks and the people, then press the cells. The matrix checks every row as you go: a task with no one accountable, or with two, is the task that slips." /></p>
    </section>

    <section className="try-again">
      <RaciTool />
    </section>

    <section className="landing-how work-report-hero">
      <div><p className="eyebrow"><LocalizedText en="What the letters mean" /></p><h2><LocalizedText en="Four roles, one rule." /></h2></div>
      <div className="landing-how-steps">
        <div><span>R</span><strong><LocalizedText en="Responsible" /></strong><p><LocalizedText en="Does the work. There can be more than one." /></p></div>
        <div><span>A</span><strong><LocalizedText en="Accountable" /></strong><p><LocalizedText en="Owns the result and signs it off. Exactly one per task." /></p></div>
        <div><span>C·I</span><strong><LocalizedText en="Consulted and Informed" /></strong><p><LocalizedText en="Asked before the work is done, or told once it is." /></p></div>
      </div>
    </section>

    <section className="card extension-privacy work-report-hero">
      <h2><LocalizedText en="From the matrix to work that gets done" /></h2>
      <p><LocalizedText en="In ZAVQERA each task gets its accountable person as the owner, a due date, and proof when it is done. Late tasks stand out on their own." /></p>
      <p><Link href="/checklists"><LocalizedText en="See the checklists" /> <span aria-hidden="true">→</span></Link></p>
    </section>
  </div>;
}
