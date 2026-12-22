import type { Metadata } from "next";
import Link from "next/link";
import { LocalizedText } from "../../components/localized-text";
import { SheetImportTool } from "../../components/sheet-import-tool";
import { getTranslate } from "../../lib/i18n-server";
import { sharePicture } from "../../lib/share-cards";

// A free converter for the checklists people already keep in spreadsheets.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  const title = t("Excel to checklist: turn a spreadsheet into steps with owners and proof · Zavqera");
  const description = t("Paste rows from Excel or Google Sheets, or open a CSV, and see them as a checklist with an owner, a deadline and proof on every step. Free, no account, nothing uploaded.");
  return { title, description, alternates: { canonical: "/excel-to-checklist" }, openGraph: { title, description, type: "website", images: sharePicture("/excel-to-checklist") }, twitter: { card: "summary_large_image" } };
}

export default async function SheetImportPage() {
  await getTranslate();
  return <div className="container extension-page">
    <section className="try-hero extension-hero work-report-hero">
      <p className="eyebrow"><LocalizedText en="Free tool" /></p>
      <h1><LocalizedText en="Your Excel checklist, as a checklist people actually tick." /></h1>
      <p className="landing-lede"><LocalizedText en="A spreadsheet shows what should happen. It does not show who did it or prove that it was done. Paste your rows and keep the steps, the owners and the dates, then add proof to every step." /></p>
    </section>

    <section className="try-again">
      <SheetImportTool />
    </section>

    <section className="card extension-privacy work-report-hero">
      <h2><LocalizedText en="Why move a checklist out of a spreadsheet" /></h2>
      <p><LocalizedText en="In a shared sheet anyone can type “done”. In ZAVQERA each step is ticked by its owner with proof, late steps stand out on their own, and the same list can repeat every week or month without copying the sheet." /></p>
      <p><Link href="/checklists"><LocalizedText en="See the checklists" /> <span aria-hidden="true">→</span></Link></p>
    </section>
  </div>;
}
