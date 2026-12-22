import type { Metadata } from "next";
import Link from "next/link";
import { LocalizedText } from "../../components/localized-text";
import { getTranslate } from "../../lib/i18n-server";
import { sharePicture } from "../../lib/share-cards";

// Founding Teams: the first small teams get the Pro plan free for three
// months in return for honest feedback. Applications come by email and are
// set up by hand, so nothing here touches billing.
const APPLY_HREF = "mailto:hello@zavqera.com?subject=Founding%20Teams&body=Team%20name%3A%0AWhat%20you%20do%3A%0ATeam%20size%3A%0AThe%20process%20you%20want%20to%20run%20in%20ZAVQERA%3A%0A";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  const title = t("Founding Teams: three months of ZAVQERA Pro, free · Zavqera");
  const description = t("For the first small teams: run your checklists in ZAVQERA with the Pro plan free for three months, in return for honest feedback.");
  return { title, description, alternates: { canonical: "/founding-teams" }, openGraph: { title, description, type: "website", images: sharePicture("/founding-teams") }, twitter: { card: "summary_large_image" } };
}

export default async function FoundingTeamsPage() {
  await getTranslate();
  return <div className="container extension-page">
    <section className="try-hero extension-hero">
      <p className="eyebrow"><LocalizedText en="Founding Teams" /></p>
      <h1><LocalizedText en="Three months of Pro, free, for the first small teams." /></h1>
      <p className="landing-lede"><LocalizedText en="We are looking for small teams that repeat the same work every week: a restaurant closing, a cleaning round, a month-end close, a client onboarding. Run it in ZAVQERA with an owner and proof on every step, and tell us honestly what works and what does not." /></p>
      <div className="extension-actions">
        <a className="button" href={APPLY_HREF}><LocalizedText en="Apply by email" /> <span aria-hidden="true">→</span></a>
        <Link className="button button-quiet" href="/checklists"><LocalizedText en="See the checklists" /></Link>
      </div>
    </section>

    <section className="landing-how">
      <div><p className="eyebrow"><LocalizedText en="What you get" /></p><h2><LocalizedText en="Free, with help to get started." /></h2></div>
      <div className="landing-how-steps">
        <div><span>1</span><strong><LocalizedText en="Pro free for three months" /></strong><p><LocalizedText en="Every Pro feature for your whole team, with no card. After three months you choose: keep going on a paid plan, or move to the free plan." /></p></div>
        <div><span>2</span><strong><LocalizedText en="Your first checklist, set up with you" /></strong><p><LocalizedText en="Send us how you work today, a sheet, a photo of a paper list or a few lines, and we turn it into your first checklist." /></p></div>
        <div><span>3</span><strong><LocalizedText en="A say in what we build" /></strong><p><LocalizedText en="Founding Teams talk to the founder directly. What you need comes first." /></p></div>
      </div>
    </section>

    <section className="card extension-privacy">
      <h2><LocalizedText en="What we ask in return" /></h2>
      <p><LocalizedText en="Use ZAVQERA for real work for at least four weeks, and answer a few short questions about it, good or bad. That is all. You do not have to write a review or recommend us, and we only name your team publicly if you say yes." /></p>
      <p><a href={APPLY_HREF}><LocalizedText en="Apply by email" /> <span aria-hidden="true">→</span></a></p>
    </section>
  </div>;
}
