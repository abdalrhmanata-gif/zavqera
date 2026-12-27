"use client";

import { useEffect, useMemo, useState } from "react";
import { previewPastedPlan } from "../app/app/start/actions";
import { ROTA_EXAMPLE, ROTA_LIMITS, buildRota, rotaAsList, rotaAsPlan, rotaLines } from "../lib/rota.mjs";
import { spreadsheetText, utf16leWithBom } from "../lib/opportunity-spreadsheet.mjs";
import { dayOf } from "../lib/shared-list.mjs";
import { makeShared } from "./shared-list-client";
import { LocalizedText, useLanguage, useTranslate } from "./localized-text";

function nextMonday() {
  const now = new Date();
  const day = now.getDay();
  const add = day === 1 ? 0 : (8 - day) % 7;
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + add);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/** Tasks and people in, a fair rota out: print it, download it, or run it in ZAVQERA. */
export function RotaTool() {
  const language = useLanguage();
  const t = useTranslate();
  const [tasks, setTasks] = useState("");
  const [people, setPeople] = useState("");
  const [every, setEvery] = useState<"day" | "week">("day");
  const [periods, setPeriods] = useState(7);
  const [start, setStart] = useState("");

  const [making, setMaking] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => { setStart(nextMonday()); }, []);
  // Coming back with the browser's button shows the page as it was left.
  useEffect(() => {
    const back = (event: PageTransitionEvent) => { if (event.persisted) setMaking(false); };
    window.addEventListener("pageshow", back);
    return () => window.removeEventListener("pageshow", back);
  }, []);

  const rota = useMemo(() => buildRota({ tasks: rotaLines(tasks, ROTA_LIMITS.tasks), people: rotaLines(people, ROTA_LIMITS.people), start, every, periods }), [tasks, people, start, every, periods]);
  const ready = rota.rows.length > 0 && Object.keys(rota.load).length > 0;

  const list = ready ? rotaAsList(rota, rotaLines(people, ROTA_LIMITS.people), every, dayOf()) : null;

  async function share() {
    if (making || !list) return;
    setMaking(true);
    setFailed(false);
    const made = await makeShared(t("Duty rota"), list, "rota", language);
    if ("error" in made) { setFailed(true); setMaking(false); return; }
    window.location.assign(`/l/${made.code}`);
  }

  function label(iso: string) {
    if (!iso) return "";
    const date = new Date(`${iso}T12:00:00`);
    return every === "day"
      ? date.toLocaleDateString(language, { weekday: "short", day: "numeric", month: "short" })
      : `${t("Week of")} ${date.toLocaleDateString(language, { day: "numeric", month: "short" })}`;
  }

  function download() {
    const blob = new Blob([utf16leWithBom(spreadsheetText([t("Task"), ...rota.dates.map(label)], rota.rows.map((row) => [row.task, ...row.cells])))], { type: "text/tab-separated-values;charset=utf-16le" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "zavqera-rota.csv";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <div className="work-report-tool">
    <div className="goal-starter goal-starter-paste work-report-form">
      <div className="rota-inputs">
        <div>
          <label htmlFor="rota-tasks"><LocalizedText en="Tasks, one per line" /></label>
          <textarea id="rota-tasks" value={tasks} onChange={(event) => setTasks(event.target.value)} placeholder={t("Empty the dishwasher")} />
        </div>
        <div>
          <label htmlFor="rota-people"><LocalizedText en="People, one per line" /></label>
          <textarea id="rota-people" value={people} onChange={(event) => setPeople(event.target.value)} placeholder={t("Sara")} />
        </div>
      </div>
      <div className="work-report-fields">
        <label><span><LocalizedText en="Rotate every" /></span>
          <select value={every} onChange={(event) => { const value = event.target.value === "week" ? "week" : "day"; setEvery(value); setPeriods(value === "week" ? 4 : 7); }}>
            <option value="day">{t("Day")}</option>
            <option value="week">{t("Week")}</option>
          </select>
        </label>
        <label><span><LocalizedText en="How many" /></span><input type="number" min={1} max={ROTA_LIMITS.periods} value={periods} onChange={(event) => setPeriods(Number(event.target.value))} /></label>
        <label><span><LocalizedText en="Starting" /></span><input type="date" value={start} onChange={(event) => setStart(event.target.value)} /></label>
      </div>
      <div className="goal-starter-paste-row">
        <button className="button button-quiet" type="button" onClick={() => { setTasks(ROTA_EXAMPLE.tasks); setPeople(ROTA_EXAMPLE.people); }}><LocalizedText en="Try an example" /></button>
      </div>
      <p className="goal-starter-note"><LocalizedText en="Free, no account needed. People are rotated so everyone gets an even share and nobody has the same task every time." /></p>
    </div>

    {ready && <div className="work-report-preview">
      <div className="work-report rota-sheet">
        <div className="rota-scroll">
          <table className="meeting-table">
            <thead><tr><th scope="col"><LocalizedText en="Task" /></th>{rota.dates.map((iso, index) => <th scope="col" key={`${index}-${iso}`}>{label(iso) || index + 1}</th>)}</tr></thead>
            <tbody>{rota.rows.map((row) => <tr key={row.task}><th scope="row">{row.task}</th>{row.cells.map((person, index) => <td key={index}>{person}</td>)}</tr>)}</tbody>
          </table>
        </div>
        <p className="goal-starter-note"><LocalizedText en="Share per person:" /> {Object.entries(rota.load).map(([person, count]) => `${person} ${count}`).join(" · ")}</p>
        <footer><LocalizedText en="Made with ZAVQERA, free checklists and reports with proof:" /> {"zavqera.com"}</footer>
      </div>
      {list && <div className="rota-live">
        <button className="button" type="button" aria-disabled={making} onClick={() => void share()}><LocalizedText en="Send it as a live list" /></button>
        <p className="goal-starter-note"><LocalizedText en="A live list is one link for everyone, with no account. Whoever ticks a task passes the turn to the next person." /></p>
        <p className="ask-error" role="alert">{failed && <LocalizedText en="The list could not be made. Please try again in a moment." />}</p>
      </div>}
      <div className="goal-starter-paste-row work-report-actions">
        <button className={list ? "button button-quiet" : "button"} type="button" onClick={() => window.print()}><LocalizedText en="Print or save as PDF" /></button>
        <button className="button button-quiet" type="button" onClick={download}><LocalizedText en="Download for Excel" /></button>
        <form action={previewPastedPlan}>
          <input type="hidden" name="lang" value={language} />
          <input type="hidden" name="pasted" value={rotaAsPlan(rota, t("Duty rota"))} />
          <button className="button button-quiet" type="submit"><LocalizedText en="Run it with proof in ZAVQERA" /> <span aria-hidden="true">→</span></button>
        </form>
      </div>
    </div>}
  </div>;
}
