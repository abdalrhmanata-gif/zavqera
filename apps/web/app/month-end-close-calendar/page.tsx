import type { Metadata } from "next";
import Link from "next/link";
import { CloseCalendarTool } from "../../components/close-calendar-tool";
import { LocalizedText } from "../../components/localized-text";
import { getTranslate } from "../../lib/i18n-server";
import { sharePicture } from "../../lib/share-cards";

// A free month-end close calendar for bookkeepers and small accounting firms.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  const title = t("Free month-end close calendar: every close step on a business day · Zavqera");
  const description = t("Pick the month and how many business days you have to close. Get each close step on a dated business day, add them to Google, Outlook or Apple Calendar, and run the close with proof. Free, no account.");
  return { title, description, alternates: { canonical: "/month-end-close-calendar" }, openGraph: { title, description, type: "website", images: sharePicture("/month-end-close-calendar") }, twitter: { card: "summary_large_image" } };
}

export default async function CloseCalendarPage() {
  await getTranslate();
  return <div className="container extension-page">
    <section className="try-hero extension-hero work-report-hero">
      <p className="eyebrow"><LocalizedText en="Free tool for bookkeepers" /></p>
      <h1><LocalizedText en="Your month-end close, dated business day by business day." /></h1>
      <p className="landing-lede"><LocalizedText en="Choose the month and how many business days you have. Each close step lands on a working day, from collecting statements to sending the report, ready for your calendar." /></p>
    </section>

    <section className="try-again">
      <CloseCalendarTool />
    </section>

    <section className="card extension-privacy work-report-hero">
      <h2><LocalizedText en="A close you can prove, every month" /></h2>
      <p><LocalizedText en="In ZAVQERA the close repeats every month on its own. Each step has an owner and a date, and is ticked off with proof: the reconciliation file, the bank statement, the report link. When a client or an auditor asks, the answer is on the step." /></p>
      <p><Link href="/checklists/month-end-close-checklist"><LocalizedText en="See the month-end close checklist" /> <span aria-hidden="true">→</span></Link></p>
    </section>
  </div>;
}
