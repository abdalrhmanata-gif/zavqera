import type { Metadata } from "next";
import Link from "next/link";
import { LocalizedText } from "../../components/localized-text";
import { OnboardingPlanTool } from "../../components/onboarding-plan-tool";
import { getTranslate } from "../../lib/i18n-server";
import { sharePicture } from "../../lib/share-cards";

// A free 30-60-90 day onboarding plan generator for small teams.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  const title = t("Free 30-60-90 day onboarding plan: every step dated and owned · Zavqera");
  const description = t("Enter the start date and who is involved. Get a 30-60-90 day onboarding plan from the week before day one to the 90-day review, each step dated and owned by HR, IT, the manager, a buddy or the new hire. Free, no account.");
  return { title, description, alternates: { canonical: "/30-60-90-onboarding-plan" }, openGraph: { title, description, type: "website", images: sharePicture("/30-60-90-onboarding-plan") }, twitter: { card: "summary_large_image" } };
}

export default async function OnboardingPlanPage() {
  await getTranslate();
  return <div className="container extension-page">
    <section className="try-hero extension-hero work-report-hero">
      <p className="eyebrow"><LocalizedText en="Free tool" /></p>
      <h1><LocalizedText en="A 30-60-90 day onboarding plan, dated and owned." /></h1>
      <p className="landing-lede"><LocalizedText en="New hires leave when the first weeks are left to chance. Enter the start date and the people involved: every step from the week before day one to the 90-day review gets a date and an owner." /></p>
    </section>

    <section className="try-again">
      <OnboardingPlanTool />
    </section>

    <section className="card extension-privacy work-report-hero">
      <h2><LocalizedText en="Onboarding that does not depend on someone remembering" /></h2>
      <p><LocalizedText en="In ZAVQERA each step has its owner and date, is ticked off with proof, and late steps stand out on their own. Save the plan once and run it again for the next hire." /></p>
      <p><Link href="/checklists"><LocalizedText en="See the checklists" /> <span aria-hidden="true">→</span></Link></p>
    </section>
  </div>;
}
