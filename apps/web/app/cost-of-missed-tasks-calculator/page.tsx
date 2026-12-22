import type { Metadata } from "next";
import Link from "next/link";
import { LocalizedText } from "../../components/localized-text";
import { MissedCostTool } from "../../components/missed-cost-tool";
import { getTranslate } from "../../lib/i18n-server";
import { sharePicture } from "../../lib/share-cards";

// A free calculator: what missed and late tasks cost a team, from its own numbers.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  const title = t("Cost of missed tasks calculator: what forgotten work costs per year · Zavqera");
  const description = t("Enter how many tasks your team handles, how many slip and what fixing one takes. See the yearly cost of missed and late tasks in money and hours, with the formula shown. Free, no account.");
  return { title, description, alternates: { canonical: "/cost-of-missed-tasks-calculator" }, openGraph: { title, description, type: "website", images: sharePicture("/cost-of-missed-tasks-calculator") }, twitter: { card: "summary_large_image" } };
}

export default async function MissedCostPage() {
  await getTranslate();
  return <div className="container extension-page">
    <section className="try-hero extension-hero work-report-hero">
      <p className="eyebrow"><LocalizedText en="Free tool" /></p>
      <h1><LocalizedText en="What do missed tasks cost your team?" /></h1>
      <p className="landing-lede"><LocalizedText en="A forgotten step rarely looks expensive on its own. Add up the rework and the direct costs over a year and the number is often big enough to act on." /></p>
    </section>

    <section className="try-again">
      <MissedCostTool />
    </section>

    <section className="card extension-privacy work-report-hero">
      <h2><LocalizedText en="Fewer misses, without chasing people" /></h2>
      <p><LocalizedText en="In ZAVQERA every step has an owner and a date, is ticked off with proof, and late steps stand out on their own, so misses are caught before they cost anything." /></p>
      <p><Link href="/checklists"><LocalizedText en="See the checklists" /> <span aria-hidden="true">→</span></Link></p>
    </section>
  </div>;
}
