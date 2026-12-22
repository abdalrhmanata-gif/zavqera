import type { Metadata } from "next";
import Link from "next/link";
import { LocalizedText } from "../../components/localized-text";
import { RotaTool } from "../../components/rota-tool";
import { getTranslate } from "../../lib/i18n-server";
import { sharePicture } from "../../lib/share-cards";

// A free duty rota generator: tasks and people in, a fair rotation out.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  const title = t("Free duty rota generator: share tasks fairly across your team · Zavqera");
  const description = t("Enter the tasks and the people, choose daily or weekly, and get a fair rota that rotates everyone. Print it, download it for Excel, or run it with proof. Free, no account.");
  return { title, description, alternates: { canonical: "/duty-rota-generator" }, openGraph: { title, description, type: "website", images: sharePicture("/duty-rota-generator") }, twitter: { card: "summary_large_image" } };
}

export default async function RotaPage() {
  await getTranslate();
  return <div className="container extension-page">
    <section className="try-hero extension-hero work-report-hero">
      <p className="eyebrow"><LocalizedText en="Free tool" /></p>
      <h1><LocalizedText en="A fair duty rota in one minute." /></h1>
      <p className="landing-lede"><LocalizedText en="List the tasks and the people. Everyone gets an even share, and nobody is stuck with the same job every day. Print it for the wall or download it for Excel." /></p>
    </section>

    <section className="try-again">
      <RotaTool />
    </section>

    <section className="card extension-privacy work-report-hero">
      <h2><LocalizedText en="A rota on the wall does not show what was done" /></h2>
      <p><LocalizedText en="In ZAVQERA the same tasks repeat every day or week on their own, each with its person, and are ticked off with proof: a note, a number or a photo. Missed tasks stand out without anyone checking the wall." /></p>
      <p><Link href="/checklists"><LocalizedText en="See the checklists" /> <span aria-hidden="true">→</span></Link></p>
    </section>
  </div>;
}
