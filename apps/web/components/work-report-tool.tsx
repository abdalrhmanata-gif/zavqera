"use client";

import { useEffect, useMemo, useState } from "react";
import { previewPastedPlan } from "../app/app/start/actions";
import { REPORT_EXAMPLE, cleanReport, decodeReport, encodeReport, parseWorkLines, reportAsPlan, type WorkReport } from "../lib/work-report.mjs";
import { LocalizedText, useLanguage, useTranslate } from "./localized-text";

function today() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

/** The finished report, as the client sees it and as it prints. */
function ReportView({ report }: { report: WorkReport }) {
  const language = useLanguage();
  const date = report.date ? new Date(`${report.date}T12:00:00`).toLocaleDateString(language, { year: "numeric", month: "long", day: "numeric" }) : "";
  return <article className="work-report" aria-label={report.job || undefined}>
    <header>
      <p className="eyebrow"><LocalizedText en="Work completion report" /></p>
      <h2>{report.job || <LocalizedText en="Completed work" />}</h2>
      <dl>
        {report.business && <div><dt><LocalizedText en="From" /></dt><dd>{report.business}</dd></div>}
        {report.client && <div><dt><LocalizedText en="For" /></dt><dd>{report.client}</dd></div>}
        {date && <div><dt><LocalizedText en="Date" /></dt><dd>{date}</dd></div>}
        {report.by && <div><dt><LocalizedText en="Done by" /></dt><dd>{report.by}</dd></div>}
      </dl>
    </header>
    <table className="meeting-table">
      <thead><tr><th scope="col">✓</th><th scope="col"><LocalizedText en="Work done" /></th><th scope="col"><LocalizedText en="Proof" /></th></tr></thead>
      <tbody>{report.items.map((item, index) => <tr key={`${index}-${item.task}`}><td aria-hidden="true">✓</td><td>{item.task}</td><td>{item.proof || "–"}</td></tr>)}</tbody>
    </table>
    {report.note && <p className="work-report-note"><strong><LocalizedText en="Note" />:</strong> {report.note}</p>}
    <footer><LocalizedText en="Made with ZAVQERA, free checklists and reports with proof:" /> {"zavqera.com"}</footer>
  </article>;
}

/**
 * Fill in the job and the work done; get a report to print, save as PDF or
 * send as a link. Opened from a link, it shows that report read-only.
 */
export function WorkReportTool() {
  const language = useLanguage();
  const t = useTranslate();
  const [shared, setShared] = useState<WorkReport | null>(null);
  const [business, setBusiness] = useState("");
  const [client, setClient] = useState("");
  const [job, setJob] = useState("");
  const [date, setDate] = useState("");
  const [by, setBy] = useState("");
  const [lines, setLines] = useState("");
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setDate(today());
    const code = new URLSearchParams(window.location.hash.replace(/^#/, "")).get("r");
    if (code) setShared(decodeReport(code));
  }, []);

  const report = useMemo(() => cleanReport({ business, client, job, date, by, note, items: parseWorkLines(lines) }), [business, client, job, date, by, note, lines]);

  function example() {
    setBusiness(REPORT_EXAMPLE.business);
    setClient(REPORT_EXAMPLE.client);
    setJob(REPORT_EXAMPLE.job);
    setBy(REPORT_EXAMPLE.by);
    setLines(REPORT_EXAMPLE.lines);
    setNote(REPORT_EXAMPLE.note);
  }

  async function copyLink() {
    const url = `${window.location.origin}${window.location.pathname}#r=${encodeReport(report)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch { setCopied(false); }
  }

  if (shared) return <div className="work-report-shared">
    <ReportView report={shared} />
    <div className="goal-starter-paste-row work-report-actions">
      <button className="button button-quiet" type="button" onClick={() => window.print()}><LocalizedText en="Print or save as PDF" /></button>
      <button className="button" type="button" onClick={() => { window.history.replaceState(null, "", window.location.pathname); setShared(null); }}><LocalizedText en="Make your own report, free" /></button>
    </div>
  </div>;

  return <div className="work-report-tool">
    <div className="goal-starter goal-starter-paste work-report-form">
      <div className="work-report-fields">
        <label><span><LocalizedText en="Your business" /></span><input value={business} onChange={(event) => setBusiness(event.target.value)} maxLength={120} /></label>
        <label><span><LocalizedText en="Client" /></span><input value={client} onChange={(event) => setClient(event.target.value)} maxLength={120} /></label>
        <label><span><LocalizedText en="Job" /></span><input value={job} onChange={(event) => setJob(event.target.value)} maxLength={120} placeholder={t("For example: monthly office clean")} /></label>
        <label><span><LocalizedText en="Date" /></span><input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
        <label><span><LocalizedText en="Done by" /></span><input value={by} onChange={(event) => setBy(event.target.value)} maxLength={120} /></label>
      </div>
      <label htmlFor="work-lines"><LocalizedText en="Work done, one line each" /></label>
      <textarea id="work-lines" value={lines} onChange={(event) => setLines(event.target.value)} placeholder={t("Windows cleaned | photo of each room")} />
      <p className="goal-starter-note"><LocalizedText en="Add the proof after a bar: what was done | how you can show it." /></p>
      <label htmlFor="work-note"><LocalizedText en="Note for the client (optional)" /></label>
      <textarea id="work-note" className="work-report-note-input" value={note} onChange={(event) => setNote(event.target.value)} maxLength={600} />
      <div className="goal-starter-paste-row">
        <button className="button button-quiet" type="button" onClick={example}><LocalizedText en="Try an example" /></button>
      </div>
      <p className="goal-starter-note"><LocalizedText en="Free, no account needed. Nothing is stored: the report stays in your browser and in the link you send." /></p>
    </div>

    {report.items.length > 0 && <div className="work-report-preview">
      <ReportView report={report} />
      <div className="goal-starter-paste-row work-report-actions">
        <button className="button" type="button" onClick={() => window.print()}><LocalizedText en="Print or save as PDF" /></button>
        <button className="button button-quiet" type="button" onClick={copyLink}>{copied ? <LocalizedText en="Link copied" /> : <LocalizedText en="Copy a link for the client" />}</button>
        <form action={previewPastedPlan}>
          <input type="hidden" name="lang" value={language} />
          <input type="hidden" name="pasted" value={reportAsPlan(report)} />
          <button className="button button-quiet" type="submit"><LocalizedText en="Run this job as a checklist" /> <span aria-hidden="true">→</span></button>
        </form>
      </div>
    </div>}
  </div>;
}
