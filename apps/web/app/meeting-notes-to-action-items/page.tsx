import type { Metadata } from "next";
import Link from "next/link";
import { LocalizedText } from "../../components/localized-text";
import { MeetingActionsTool } from "../../components/meeting-actions-tool";
import { getTranslate } from "../../lib/i18n-server";
import { sharePicture } from "../../lib/share-cards";

// A free tool for people searching for a way to turn meeting notes into
// action items. Rules only, in the browser: no AI cost, no account.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  const title = t("Meeting notes to action items: free tool with owners and deadlines · Zavqera");
  const description = t("Paste your meeting notes and get the action items in a table, each with its owner and deadline. Copy them, download them for Excel, or track them with proof. Free, no account.");
  return { title, description, alternates: { canonical: "/meeting-notes-to-action-items" }, openGraph: { title, description, type: "website", images: sharePicture("/meeting-notes-to-action-items") }, twitter: { card: "summary_large_image" } };
}

export default async function MeetingActionsPage() {
  await getTranslate();
  return <div className="container extension-page">
    <section className="try-hero extension-hero">
      <p className="eyebrow"><LocalizedText en="Free tool" /></p>
      <h1><LocalizedText en="Meeting notes to action items, with an owner and a deadline." /></h1>
      <p className="landing-lede"><LocalizedText en="Paste the notes of a meeting, an email or a chat thread. You get the tasks in a table, with who does each one and by when, so nothing agreed in the room gets lost." /></p>
    </section>

    <section className="try-again">
      <MeetingActionsTool />
    </section>

    <section className="landing-how">
      <div><p className="eyebrow"><LocalizedText en="How it reads your notes" /></p><h2><LocalizedText en="Write it the way you already do." /></h2></div>
      <div className="landing-how-steps">
        <div><span>1</span><strong><LocalizedText en="Who" /></strong><p><LocalizedText en="“Sara: …”, “@Omar …”, “Lena will …” or “(Sara)” at the end of a line are all read as the owner." /></p></div>
        <div><span>2</span><strong><LocalizedText en="By when" /></strong><p><LocalizedText en="“by Friday”, “before 15 Dec”, “tomorrow” or a date are copied as you wrote them, never guessed." /></p></div>
        <div><span>3</span><strong><LocalizedText en="What" /></strong><p><LocalizedText en="Lines under “Action items” or “Next steps”, and lines that start with a verb, become tasks. Discussion stays out." /></p></div>
      </div>
    </section>

    <section className="card extension-privacy">
      <h2><LocalizedText en="An action item is only done when you can show it" /></h2>
      <p><LocalizedText en="In ZAVQERA each task keeps its owner and deadline, and is ticked off with proof: a note, a link or a photo. Late tasks stand out on their own, so nobody has to chase after the meeting." /></p>
      <p><Link href="/checklists"><LocalizedText en="See the checklists" /> <span aria-hidden="true">→</span></Link></p>
    </section>
  </div>;
}
