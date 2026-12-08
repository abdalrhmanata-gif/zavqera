"use client";

import { useMemo, useState } from "react";
import { previewPastedPlan } from "../app/app/start/actions";
import { RACI_EXAMPLE, nextRole, raciAsPlan, raciProblems, resizeGrid, type RaciGrid } from "../lib/raci.mjs";
import { rotaLines } from "../lib/rota.mjs";
import { spreadsheetText, utf16leWithBom } from "../lib/opportunity-spreadsheet.mjs";
import { LocalizedText, useLanguage, useTranslate } from "./localized-text";

/** Tasks and people in; press the cells to set R, A, C or I; gaps are shown per row. */
export function RaciTool() {
  const language = useLanguage();
  const t = useTranslate();
  const [tasksText, setTasksText] = useState("");
  const [peopleText, setPeopleText] = useState("");
  const [saved, setSaved] = useState<RaciGrid>({});

  const tasks = useMemo(() => rotaLines(tasksText, 25), [tasksText]);
  const people = useMemo(() => rotaLines(peopleText, 10), [peopleText]);
  const grid = useMemo(() => resizeGrid(tasks, people, saved), [tasks, people, saved]);
  const problems = useMemo(() => raciProblems(grid, tasks, people), [grid, tasks, people]);
  const ready = tasks.length > 0 && people.length > 0;
  const gaps = Object.values(problems).filter((list) => list.length).length;

  function press(task: string, person: string) {
    setSaved({ ...grid, [task]: { ...grid[task], [person]: nextRole(grid[task][person]) } });
  }

  function problemText(list: string[]) {
    if (list.includes("many-a")) return t("More than one A");
    if (list.includes("no-a")) return t("No A yet");
    if (list.includes("no-r")) return t("Nobody does it");
    return "";
  }

  function download() {
    const blob = new Blob([utf16leWithBom(spreadsheetText([t("Task"), ...people], tasks.map((task) => [task, ...people.map((person) => grid[task][person])])))], { type: "text/tab-separated-values;charset=utf-16le" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "zavqera-raci.csv";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <div className="work-report-tool">
    <div className="goal-starter goal-starter-paste work-report-form">
      <div className="rota-inputs">
        <div>
          <label htmlFor="raci-tasks"><LocalizedText en="Tasks or decisions, one per line" /></label>
          <textarea id="raci-tasks" value={tasksText} onChange={(event) => setTasksText(event.target.value)} placeholder={t("Approve the budget")} />
        </div>
        <div>
          <label htmlFor="raci-people"><LocalizedText en="People or roles, one per line" /></label>
          <textarea id="raci-people" value={peopleText} onChange={(event) => setPeopleText(event.target.value)} placeholder={t("Project manager")} />
        </div>
      </div>
      <div className="goal-starter-paste-row">
        <button className="button button-quiet" type="button" onClick={() => { setTasksText(RACI_EXAMPLE.tasks); setPeopleText(RACI_EXAMPLE.people); setSaved(RACI_EXAMPLE.grid); }}><LocalizedText en="Try an example" /></button>
      </div>
      <p className="goal-starter-note"><LocalizedText en="Press a cell to set R, A, C or I. R does the work, A owns the result (exactly one per task), C is asked before, I is told after." /></p>
    </div>

    {ready && <div className="work-report-preview">
      <div className="work-report rota-sheet">
        <div className="rota-scroll">
          <table className="meeting-table raci-table">
            <thead><tr><th scope="col"><LocalizedText en="Task" /></th>{people.map((person) => <th scope="col" key={person}>{person}</th>)}<th scope="col"><LocalizedText en="Check" /></th></tr></thead>
            <tbody>{tasks.map((task) => <tr key={task}>
              <th scope="row">{task}</th>
              {people.map((person) => <td key={person}><button type="button" className={`raci-cell raci-${grid[task][person] || "none"}`} onClick={() => press(task, person)} aria-label={`${task} – ${person}: ${grid[task][person] || "–"}`}>{grid[task][person] || "·"}</button></td>)}
              <td className={problems[task].length ? "meeting-missing" : "raci-ok"}>{problemText(problems[task]) || "✓"}</td>
            </tr>)}</tbody>
          </table>
        </div>
        <p className="goal-starter-note">{gaps ? <LocalizedText en="Rows with a warning will slip: every task needs exactly one A." /> : <LocalizedText en="Every task has one owner. This matrix is ready to share." />}</p>
        <footer><LocalizedText en="Made with ZAVQERA, free checklists and reports with proof:" /> {"zavqera.com"}</footer>
      </div>
      <div className="goal-starter-paste-row work-report-actions">
        <button className="button" type="button" onClick={() => window.print()}><LocalizedText en="Print or save as PDF" /></button>
        <button className="button button-quiet" type="button" onClick={download}><LocalizedText en="Download for Excel" /></button>
        <form action={previewPastedPlan}>
          <input type="hidden" name="lang" value={language} />
          <input type="hidden" name="pasted" value={raciAsPlan(grid, tasks, people, t("RACI matrix"))} />
          <button className="button button-quiet" type="submit"><LocalizedText en="Track the tasks in ZAVQERA" /> <span aria-hidden="true">→</span></button>
        </form>
      </div>
    </div>}
  </div>;
}
