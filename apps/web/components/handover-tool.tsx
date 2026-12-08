"use client";

import { useEffect, useState } from "react";
import { previewPastedPlan } from "../app/app/start/actions";
import { HANDOVER_SECTIONS, handoverAsPlan, handoverLines, type HandoverKind } from "../lib/handover.mjs";
import { LocalizedText, useLanguage, useTranslate } from "./localized-text";

/** A guided handover note for a shift or a project; the open items carry on as owned steps. */
export function HandoverTool() {
  const language = useLanguage();
  const t = useTranslate();
  const [kind, setKind] = useState<HandoverKind>("shift");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("");
  const [text, setText] = useState<Record<string, string>>({});

  useEffect(() => { setDate(new Date().toISOString().slice(0, 10)); }, []);

  const label: Record<string, string> = {
    done: t("Done this shift"), open: t("Still open: the next person takes these"), watch: t("Watch out for"), contacts: t("Who to call"),
    status: t("Where the project stands"), decisions: t("Decisions made and why"), risks: t("Risks and deadlines"), access: t("Files, accounts and access (no passwords)"),
  };
  const hint: Record<string, string> = {
    done: t("One line each"), open: t("One task per line"), watch: t("Equipment, customers, deliveries…"), contacts: t("Name and role"),
    status: t("Two or three lines"), decisions: t("One per line"), risks: t("What could slip, and when"), access: t("Where things are, not the secrets"),
  };
  const sections = HANDOVER_SECTIONS[kind];
  const filled = sections.some((key) => handoverLines(text[key] ?? "").length > 0);
  const title = `${kind === "shift" ? t("Shift handover") : t("Project handover")}${from || to ? `: ${from || "…"} → ${to || "…"}` : ""}`;
  const when = date ? new Date(`${date}T12:00:00`).toLocaleDateString(language, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "";

  return <div className="work-report-tool">
    <div className="goal-starter goal-starter-paste work-report-form">
      <div className="handover-kind" role="radiogroup" aria-label={t("Kind of handover")}>
        {(["shift", "project"] as const).map((option) => <button key={option} type="button" role="radio" aria-checked={kind === option} className={kind === option ? "button" : "button button-quiet"} onClick={() => setKind(option)}>
          {option === "shift" ? <LocalizedText en="Shift handover" /> : <LocalizedText en="Project handover" />}
        </button>)}
      </div>
      <div className="work-report-fields">
        <label><span><LocalizedText en="From" /></span><input value={from} onChange={(event) => setFrom(event.target.value)} maxLength={60} placeholder={t("Name (optional)")} /></label>
        <label><span><LocalizedText en="To" /></span><input value={to} onChange={(event) => setTo(event.target.value)} maxLength={60} placeholder={t("Name (optional)")} /></label>
        <label><span><LocalizedText en="Date" /></span><input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
      </div>
      {sections.map((key) => <label key={key} className="handover-section">
        <span>{label[key]}</span>
        <textarea rows={key === "open" ? 5 : 3} value={text[key] ?? ""} onChange={(event) => setText({ ...text, [key]: event.target.value })} placeholder={hint[key]} maxLength={4000} />
      </label>)}
      <p className="goal-starter-note"><LocalizedText en="Free, no account needed. Nothing you type is saved or sent until you choose to open it in ZAVQERA. Never put passwords in a handover." /></p>
    </div>

    {filled && <div className="work-report-preview">
      <div className="work-report">
        <h2>{title}</h2>
        {when && <p className="goal-starter-note">{when}</p>}
        {sections.map((key) => {
          const lines = handoverLines(text[key] ?? "");
          return lines.length ? <section key={key}><h3>{label[key]}</h3><ul>{lines.map((line, index) => <li key={index}>{line}</li>)}</ul></section> : null;
        })}
        <p className="handover-sign"><LocalizedText en="Handed over by" />{": "}{from || "____________"}{"   "}<LocalizedText en="Received by" />{": "}{to || "____________"}</p>
        <footer><LocalizedText en="Made with ZAVQERA, free checklists and reports with proof:" /> {"zavqera.com"}</footer>
      </div>
      <div className="goal-starter-paste-row work-report-actions">
        {handoverLines(text.open ?? "").length > 0 && <form action={previewPastedPlan}>
          <input type="hidden" name="lang" value={language} />
          <input type="hidden" name="pasted" value={handoverAsPlan({ title, to, open: text.open, confirm: t("Confirm the handover was received") })} />
          <button className="button" type="submit"><LocalizedText en="Track the open items with proof in ZAVQERA" /> <span aria-hidden="true">→</span></button>
        </form>}
        <button className="button button-quiet" type="button" onClick={() => window.print()}><LocalizedText en="Print or save as PDF" /></button>
      </div>
    </div>}
  </div>;
}
