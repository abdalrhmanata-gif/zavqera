import type { Metadata } from "next";
import Link from "next/link";
import { LocalizedFill, LocalizedText } from "../../../components/localized-text";
import { PlanDay } from "../../../components/plan-dates-client";
import { CountView } from "../../../components/page-metrics";
import { readProofReport } from "../../../lib/supabase/proof-report-repository";
import { reportPlan } from "../../../lib/proof-report.mjs";
import { encodePlan } from "../../../lib/pasted-plan-codec.mjs";
import { proofLinkLabel } from "../../../lib/step-proof.mjs";

// The page a business sends its client: what was done, when, and the proof.
// The token is the only key, so the page is never indexed, cached or passed
// on as a referrer. Nothing here names who on the team did the work.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Proof of work · Zavqera" },
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

const FOOTER = "/?utm_source=proof_report&utm_medium=footer";

export default async function ProofReportPage({ params }: { params: Promise<{ token: string }> }) {
  const report = await readProofReport((await params).token);
  if (!report) {
    return <div className="container done-page">
      <section className="card done-card">
        <p className="eyebrow">ZAVQERA</p>
        <h1><LocalizedText en="This proof link does not work" /></h1>
        <p><LocalizedText en="It may have been stopped by the sender, or copied only in part. Ask them for a new link." /></p>
      </section>
    </div>;
  }
  const plan = encodePlan(reportPlan(report));
  const remix = plan ? `/try?plan=${plan}&utm_source=proof_report&utm_medium=remix` : "/try?utm_source=proof_report&utm_medium=remix";
  const percent = report.total ? Math.round((report.done / report.total) * 100) : 0;

  return <div className="container proof-page">
    <CountView path="/proof/opened" />
    <header className="card proof-header">
      <p className="eyebrow">{report.business || "ZAVQERA"}</p>
      <h1>{report.missionName}</h1>
      <p className="proof-progress-text">
        {report.closed || (report.total > 0 && report.done === report.total)
          ? <strong className="proof-all-done">✓ <LocalizedText en="All steps done" /></strong>
          : <LocalizedFill en="{done} of {total} steps done" values={{ done: report.done, total: report.total }} />}
      </p>
      <div className="proof-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><span style={{ width: `${percent}%` }} /></div>
    </header>

    <ol className="proof-steps">
      {report.steps.map((step, index) => <li key={`${index}-${step.title}`} className={`card proof-step${step.done ? " is-done" : ""}`}>
        <div className="proof-step-head">
          <span className="proof-step-mark" aria-hidden="true">{step.done ? "✓" : index + 1}</span>
          <div>
            <strong>{step.title}</strong>
            <p className="action-hint">
              {step.done
                ? <>{<LocalizedText en="Done" />}{step.completedAt && <> · <PlanDay value={step.completedAt.slice(0, 10)} /></>}</>
                : <>{<LocalizedText en="Not done yet" />}{step.dueOn && <> · <LocalizedText en="Due" /> <PlanDay value={step.dueOn} /></>}</>}
            </p>
          </div>
        </div>
        {(step.note || step.url) && <p className="proof-step-note">
          {step.note}
          {step.note && step.url && " · "}
          {step.url && <a href={step.url} target="_blank" rel="noopener noreferrer nofollow ugc">{proofLinkLabel(step.url)}</a>}
        </p>}
        {step.photoUrl && <a className="proof-step-photo" href={step.photoUrl} target="_blank" rel="noopener noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={step.photoUrl} alt={step.title} loading="lazy" />
        </a>}
      </li>)}
    </ol>

    <footer className="card proof-footer">
      <p className="proof-verified"><strong>✓ <LocalizedText en="Verified with ZAVQERA" /></strong></p>
      <p className="action-hint"><LocalizedText en="Each step was marked done by the person who did it, with proof saved at the time." /></p>
      <div className="proof-footer-actions">
        <Link className="button" href={remix}><LocalizedText en="Make a checklist like this" /></Link>
        <Link className="button button-quiet" href={FOOTER}><LocalizedText en="What is ZAVQERA?" /></Link>
      </div>
      <small className="action-hint"><LocalizedText en="Free. Give each step an owner and get proof when it is done." /></small>
    </footer>
  </div>;
}
