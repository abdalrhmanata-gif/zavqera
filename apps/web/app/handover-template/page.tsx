import type { Metadata } from "next";
import Link from "next/link";
import { HandoverTool } from "../../components/handover-tool";
import { LocalizedText } from "../../components/localized-text";
import { getTranslate } from "../../lib/i18n-server";
import { sharePicture } from "../../lib/share-cards";

// A free shift and project handover template builder.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  const title = t("Free handover template for shifts and projects: nothing left in someone's head · Zavqera");
  const description = t("Fill in a guided shift or project handover: what is done, what is still open, what to watch and who to call. Print it, or turn the open items into steps the next person owns. Free, no account.");
  return { title, description, alternates: { canonical: "/handover-template" }, openGraph: { title, description, type: "website", images: sharePicture("/handover-template") }, twitter: { card: "summary_large_image" } };
}

export default async function HandoverPage() {
  await getTranslate();
  return <div className="container extension-page">
    <section className="try-hero extension-hero work-report-hero">
      <p className="eyebrow"><LocalizedText en="Free tool" /></p>
      <h1><LocalizedText en="A handover that leaves nothing in someone's head." /></h1>
      <p className="landing-lede"><LocalizedText en="Most dropped work falls between two people. Fill in the handover in a few minutes: what is done, what is still open, what to watch and who to call." /></p>
    </section>

    <section className="try-again">
      <HandoverTool />
    </section>

    <section className="card extension-privacy work-report-hero">
      <h2><LocalizedText en="Open items that do not get lost" /></h2>
      <p><LocalizedText en="In ZAVQERA the open items become steps owned by the person taking over, ticked off with proof, so the next handover starts from what was really done." /></p>
      <p><Link href="/checklists"><LocalizedText en="See the checklists" /> <span aria-hidden="true">→</span></Link></p>
    </section>
  </div>;
}
