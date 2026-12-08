"use client";

import { useEffect, useMemo, useState } from "react";
import { previewPastedPlan } from "../app/app/start/actions";
import { CLOSE_LIMITS, CLOSE_STEPS, closeAsPlan, closeCalendarIcs, closeSchedule } from "../lib/close-calendar.mjs";
import { LocalizedText, useLanguage, useTranslate } from "./localized-text";

function lastMonth() {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

/** Pick the month and the number of close days; get dated steps and a calendar file. */
export function CloseCalendarTool() {
  const language = useLanguage();
  const t = useTranslate();
  const [month, setMonth] = useState("");
  const [days, setDays] = useState(5);
  const [steps, setSteps] = useState("");

  useEffect(() => {
    setMonth(lastMonth());
    setSteps((CLOSE_STEPS[language as keyof typeof CLOSE_STEPS] ?? CLOSE_STEPS.en).join("\n"));
  }, [language]);

  const schedule = useMemo(() => closeSchedule({ month, days, steps: steps.split("\n") }), [month, days, steps]);

  function when(iso: string) {
    return new Date(`${iso}T12:00:00`).toLocaleDateString(language, { weekday: "short", day: "numeric", month: "short" });
  }

  function downloadCalendar() {
    const blob = new Blob([closeCalendarIcs(schedule, { month })], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `zavqera-month-end-close-${month}.ics`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <div className="work-report-tool">
    <div className="goal-starter goal-starter-paste work-report-form">
      <div className="work-report-fields">
        <label><span><LocalizedText en="Month you are closing" /></span><input type="month" value={month} onChange={(event) => setMonth(event.target.value)} /></label>
        <label><span><LocalizedText en="Close within (business days)" /></span><input type="number" min={1} max={CLOSE_LIMITS.days} value={days} onChange={(event) => setDays(Number(event.target.value))} /></label>
      </div>
      <label htmlFor="close-steps"><LocalizedText en="Close steps, in order (edit freely)" /></label>
      <textarea id="close-steps" value={steps} onChange={(event) => setSteps(event.target.value)} />
      <p className="goal-starter-note"><LocalizedText en="Weekends are skipped. Public holidays differ by country: if a date falls on one, move that step by a day." /></p>
    </div>

    {schedule.length > 0 && <div className="work-report-preview">
      <div className="work-report rota-sheet">
        <table className="meeting-table">
          <thead><tr><th scope="col"><LocalizedText en="Business day" /></th><th scope="col"><LocalizedText en="Date" /></th><th scope="col"><LocalizedText en="Step" /></th></tr></thead>
          <tbody>{schedule.map((item, index) => <tr key={`${index}-${item.step}`}><td>{`BD${item.day}`}</td><td>{when(item.date)}</td><td>{item.step}</td></tr>)}</tbody>
        </table>
        <footer><LocalizedText en="Made with ZAVQERA, free checklists and reports with proof:" /> {"zavqera.com"}</footer>
      </div>
      <div className="goal-starter-paste-row work-report-actions">
        <button className="button" type="button" onClick={downloadCalendar}><LocalizedText en="Add to my calendar (.ics)" /></button>
        <button className="button button-quiet" type="button" onClick={() => window.print()}><LocalizedText en="Print or save as PDF" /></button>
        <form action={previewPastedPlan}>
          <input type="hidden" name="lang" value={language} />
          <input type="hidden" name="pasted" value={closeAsPlan(schedule, `${t("Month-end close")} ${month}`)} />
          <button className="button button-quiet" type="submit"><LocalizedText en="Run the close with proof in ZAVQERA" /> <span aria-hidden="true">→</span></button>
        </form>
      </div>
    </div>}
  </div>;
}
