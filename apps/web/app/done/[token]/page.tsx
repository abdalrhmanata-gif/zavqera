import type { Metadata } from "next";
import Link from "next/link";
import { LocalizedText } from "../../../components/localized-text";
import { PlanDay } from "../../../components/plan-dates-client";
import { DoneStepForm } from "../../../components/done-step-form";
import { readDoneLink } from "../../../lib/supabase/done-link-repository";
import { doneLinkProblem } from "../../../lib/done-link.mjs";
import { proofLinkLabel } from "../../../lib/step-proof.mjs";
import { getTranslate } from "../../../lib/i18n-server";

// The page behind "Mark it done" in the step owner's email. Reading it
// changes nothing; only the button does. The token is in the address, so
// the page is never indexed, cached or sent on as a referrer.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Mark a step done · Zavqera" },
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function DoneStepPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [step, t] = await Promise.all([readDoneLink(token), getTranslate()]);

  if (step.state === "invalid" || step.state === "expired" || step.state === "gone" || step.state === "cancelled") {
    return <div className="container done-page">
      <section className="card done-card">
        <p className="eyebrow">ZAVQERA</p>
        <h1><LocalizedText en="This link cannot be used" /></h1>
        {"title" in step && step.title && <p className="done-step-title">{step.title}</p>}
        <p>{t(doneLinkProblem(step.state))}</p>
        <Link className="button" href="/app"><LocalizedText en="Open ZAVQERA" /></Link>
      </section>
    </div>;
  }

  return <div className="container done-page">
    <section className="card done-card">
      <p className="eyebrow">{step.missionName || "ZAVQERA"}</p>
      <h1 className="done-step-title">{step.title}</h1>
      {step.dueOn && <p className="due-chip">{t("Due")} <PlanDay value={step.dueOn} /></p>}
      {step.state === "done"
        ? <div className="done-finished" role="status">
          <p className="done-finished-mark"><span aria-hidden="true">✓ </span><LocalizedText en="This step is done." /></p>
          {(step.proofNote || step.proofUrl || step.hasPhoto) && <p className="action-hint">
            {t("Proof:")}{" "}
            {step.proofNote}
            {step.proofNote && step.proofUrl && " · "}
            {step.proofUrl && proofLinkLabel(step.proofUrl)}
            {(step.proofNote || step.proofUrl) && step.hasPhoto && " · "}
            {step.hasPhoto && t("Photo proof")}
          </p>}
          <Link className="button button-quiet" href="/app"><LocalizedText en="Open ZAVQERA" /></Link>
        </div>
        : <DoneStepForm token={token} />}
    </section>
  </div>;
}
