import type { Metadata } from "next";
import Link from "next/link";
import { LocalizedText } from "../../components/localized-text";
import { WorkReportTool } from "../../components/work-report-tool";
import { getTranslate } from "../../lib/i18n-server";
import { sharePicture } from "../../lib/share-cards";

// A free work completion report for small service businesses: fill it in,
// print it or send the client a link. Nothing is stored on a server.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  const title = t("Free work completion report: show the client what was done, with proof · Zavqera");
  const description = t("Make a work completion report in a minute: the job, the date, what was done and the proof for each line. Print it, save it as PDF or send the client a link. Free, no account.");
  return { title, description, alternates: { canonical: "/work-completion-report" }, openGraph: { title, description, type: "website", images: sharePicture("/work-completion-report") }, twitter: { card: "summary_large_image" } };
}

export default async function WorkReportPage() {
  await getTranslate();
  return <div className="container extension-page">
    <section className="try-hero extension-hero work-report-hero">
      <p className="eyebrow"><LocalizedText en="Free tool" /></p>
      <h1><LocalizedText en="A work completion report your client can trust." /></h1>
      <p className="landing-lede"><LocalizedText en="List what you did and how you can show it: a photo, a receipt, a signature. Print the report, save it as PDF, or send the client one link. Fewer “did you really do it?” calls, faster sign-off." /></p>
    </section>

    <section className="try-again">
      <WorkReportTool />
    </section>

    <section className="card extension-privacy work-report-hero">
      <h2><LocalizedText en="The same job next week, without writing it again" /></h2>
      <p><LocalizedText en="In ZAVQERA the job becomes a checklist your team runs every time, each step with an owner and its proof. When the job is done, the report for the client is already there." /></p>
      <p><Link href="/checklists"><LocalizedText en="See the checklists" /> <span aria-hidden="true">→</span></Link></p>
    </section>
  </div>;
}
