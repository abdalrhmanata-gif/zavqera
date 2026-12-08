"use client";

import { useEffect, useMemo, useState } from "react";
import { previewPastedPlan } from "../app/app/start/actions";
import { ONBOARDING_OWNERS, onboardingAsPlan, onboardingPlan, type OnboardingOwner } from "../lib/onboarding-plan.mjs";
import { spreadsheetText, utf16leWithBom } from "../lib/opportunity-spreadsheet.mjs";
import { LocalizedText, useLanguage, useTranslate } from "./localized-text";

function inTwoWeeks() {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 14);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/** A start date and names in; a dated 30-60-90 plan out, each step with its owner. */
export function OnboardingPlanTool() {
  const language = useLanguage();
  const t = useTranslate();
  const [start, setStart] = useState("");
  const [hire, setHire] = useState("");
  const [names, setNames] = useState<Partial<Record<OnboardingOwner, string>>>({});

  useEffect(() => { setStart(inTwoWeeks()); }, []);

  const roleLabel: Record<OnboardingOwner, string> = { hr: t("HR"), it: t("IT"), manager: t("Manager"), buddy: t("Buddy"), hire: t("New hire") };
  const plan = useMemo(() => onboardingPlan({ start, lang: language }), [start, language]);
  const phaseLabel = { before: t("Before day one"), first30: t("Days 1–30"), to60: t("Days 31–60"), to90: t("Days 61–90") };
  const who = (owner: OnboardingOwner) => (owner === "hire" ? hire : names[owner]) || roleLabel[owner];

  function when(iso: string) {
    return iso ? new Date(`${iso}T12:00:00`).toLocaleDateString(language, { weekday: "short", day: "numeric", month: "short" }) : "";
  }

  function download() {
    const rows = plan.map((step) => [phaseLabel[step.phase], step.date, step.text, who(step.owner), "", ""]);
    const blob = new Blob([utf16leWithBom(spreadsheetText([t("Phase"), t("Date"), t("Step"), t("Owner"), t("Done on"), t("Proof (note or link)")], rows))], { type: "text/tab-separated-values;charset=utf-16le" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "zavqera-onboarding-30-60-90.csv";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <div className="work-report-tool">
    <div className="goal-starter goal-starter-paste work-report-form">
      <div className="work-report-fields">
        <label><span><LocalizedText en="Start date" /></span><input type="date" value={start} onChange={(event) => setStart(event.target.value)} /></label>
        <label><span><LocalizedText en="New hire (optional)" /></span><input value={hire} onChange={(event) => setHire(event.target.value)} maxLength={60} /></label>
        {ONBOARDING_OWNERS.filter((owner) => owner !== "hire").map((owner) => <label key={owner}><span>{roleLabel[owner]}</span><input value={names[owner] ?? ""} onChange={(event) => setNames({ ...names, [owner]: event.target.value })} maxLength={60} placeholder={t("Name (optional)")} /></label>)}
      </div>
      <p className="goal-starter-note"><LocalizedText en="Free, no account needed. A common pattern to start from: change the steps once you open the plan." /></p>
    </div>

    {plan[0]?.date && <div className="work-report-preview">
      <div className="work-report rota-sheet">
        <table className="meeting-table">
          <thead><tr><th scope="col"><LocalizedText en="Date" /></th><th scope="col"><LocalizedText en="Step" /></th><th scope="col"><LocalizedText en="Owner" /></th></tr></thead>
          <tbody>{plan.map((step, index) => <tr key={index} className={index === 0 || plan[index - 1].phase !== step.phase ? "onboarding-phase-start" : undefined}>
            <td><small className="onboarding-phase">{index === 0 || plan[index - 1].phase !== step.phase ? phaseLabel[step.phase] : ""}</small>{when(step.date)}</td>
            <td>{step.text}</td><td>{who(step.owner)}</td>
          </tr>)}</tbody>
        </table>
        <footer><LocalizedText en="Made with ZAVQERA, free checklists and reports with proof:" /> {"zavqera.com"}</footer>
      </div>
      <div className="goal-starter-paste-row work-report-actions">
        <form action={previewPastedPlan}>
          <input type="hidden" name="lang" value={language} />
          <input type="hidden" name="pasted" value={onboardingAsPlan(plan, { ...names, hire }, `${t("Onboarding")}${hire ? ` – ${hire}` : ""}`)} />
          <button className="button" type="submit"><LocalizedText en="Run the onboarding with proof in ZAVQERA" /> <span aria-hidden="true">→</span></button>
        </form>
        <button className="button button-quiet" type="button" onClick={() => window.print()}><LocalizedText en="Print or save as PDF" /></button>
        <button className="button button-quiet" type="button" onClick={download}><LocalizedText en="Download for Excel" /></button>
      </div>
    </div>}
  </div>;
}
