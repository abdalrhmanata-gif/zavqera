import type { Metadata } from "next";
import Link from "next/link";
import { GoalStarter } from "../../components/goal-starter";
import { LocalizedText } from "../../components/localized-text";
import { getTranslate } from "../../lib/i18n-server";
import { sharePicture } from "../../lib/share-cards";

// A free tool page for people searching for an SOP generator or template.
// It reuses the try-before-signup box: describe a process or paste your
// notes, and see it as steps with an owner and proof, without an account.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  const title = t("Free SOP generator: turn any process into steps with an owner and proof · Zavqera");
  const description = t("Describe a process or paste your notes and get a standard operating procedure as clear steps, each with an owner and the proof to keep. Free, no account needed.");
  return { title, description, alternates: { canonical: "/sop-generator" }, openGraph: { title, description, type: "website", images: sharePicture("/sop-generator") }, twitter: { card: "summary_large_image" } };
}

export default async function SopGeneratorPage() {
  await getTranslate();
  return <div className="container extension-page">
    <section className="try-hero extension-hero">
      <p className="eyebrow"><LocalizedText en="Free SOP generator" /></p>
      <h1><LocalizedText en="Turn any process into an SOP your team can follow." /></h1>
      <p className="landing-lede"><LocalizedText en="Describe the process in one sentence, or paste the notes, the email or the AI answer you already have. You get clear steps, each with an owner and the proof to keep when it is done. No account needed." /></p>
    </section>

    <section className="try-again">
      <GoalStarter mode="preview" inputId="sop-generator" initialTab="paste" />
    </section>

    <section className="landing-how">
      <div><p className="eyebrow"><LocalizedText en="What makes an SOP work" /></p><h2><LocalizedText en="Three things most SOPs are missing." /></h2></div>
      <div className="landing-how-steps">
        <div><span>1</span><strong><LocalizedText en="One owner per step" /></strong><p><LocalizedText en="Not “the team” or “someone”. A step with one named owner gets done; a shared step waits." /></p></div>
        <div><span>2</span><strong><LocalizedText en="A due date" /></strong><p><LocalizedText en="When the work repeats, each run needs its own date, so a late step shows up on its own." /></p></div>
        <div><span>3</span><strong><LocalizedText en="Proof when it is done" /></strong><p><LocalizedText en="A note, a number, a link or a photo. A tick says someone clicked; proof says the work happened." /></p></div>
      </div>
    </section>

    <section className="card extension-privacy">
      <h2><LocalizedText en="Prefer to start from a ready SOP?" /></h2>
      <p><LocalizedText en="Browse free checklists for client onboarding, month-end close, employee onboarding and more, each step with the proof to keep." /></p>
      <p><Link href="/checklists"><LocalizedText en="See the checklists" /> <span aria-hidden="true">→</span></Link></p>
    </section>
  </div>;
}
