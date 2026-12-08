"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import { previewPastedPlan } from "../app/app/start/actions";
import { IMPORT_EXAMPLE, IMPORT_LIMITS, importAsPlan, importRows } from "../lib/sheet-import.mjs";
import { LocalizedText, useLanguage, useTranslate } from "./localized-text";

/** Paste rows from Excel or Google Sheets, or open a CSV file; see them as checklist steps. */
export function SheetImportTool() {
  const language = useLanguage();
  const t = useTranslate();
  const [text, setText] = useState("");
  const [fileError, setFileError] = useState(false);
  const result = useMemo(() => importRows(text), [text]);

  async function open(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    setFileError(false);
    if (!file) return;
    if (!/\.(csv|tsv|txt)$/i.test(file.name) || file.size > IMPORT_LIMITS.chars * 4) { setFileError(true); return; }
    setText((await file.text()).slice(0, IMPORT_LIMITS.chars));
  }

  return <div className="work-report-tool">
    <div className="goal-starter goal-starter-paste work-report-form">
      <label htmlFor="sheet-rows"><LocalizedText en="Paste rows from Excel or Google Sheets" /></label>
      <textarea id="sheet-rows" value={text} onChange={(event) => setText(event.target.value)} placeholder={t("Select the rows in your sheet, copy, and paste them here.")} />
      <div className="goal-starter-paste-row">
        <label className="button button-quiet sheet-file"><LocalizedText en="Or open a CSV file" /><input type="file" accept=".csv,.tsv,.txt,text/csv" onChange={open} /></label>
        <button className="button button-quiet" type="button" onClick={() => setText(IMPORT_EXAMPLE)}><LocalizedText en="Try an example" /></button>
      </div>
      {fileError && <p className="error-state" role="alert"><LocalizedText en="Open a .csv file. For an .xlsx file, copy the rows in Excel and paste them above, or save it as CSV first." /></p>}
      <p className="goal-starter-note"><LocalizedText en="Free, no account needed. Columns named Task, Owner, Due and Proof are picked up in six languages. Nothing is uploaded." /></p>
    </div>

    {result.steps.length > 0 && <div className="work-report-preview">
      <div className="work-report rota-sheet">
        <table className="meeting-table">
          <thead><tr><th scope="col">#</th><th scope="col"><LocalizedText en="Step" /></th><th scope="col"><LocalizedText en="Owner" /></th><th scope="col"><LocalizedText en="Deadline" /></th><th scope="col"><LocalizedText en="Proof" /></th></tr></thead>
          <tbody>{result.steps.map((step, index) => <tr key={`${index}-${step.task}`}><td>{index + 1}</td><td>{step.task}</td><td>{step.owner || "–"}</td><td>{step.due || "–"}</td><td>{step.proof || "–"}</td></tr>)}</tbody>
        </table>
        {!result.header && <p className="goal-starter-note"><LocalizedText en="No header row found, so the first column is read as the step. Add a header row (Task, Owner, Due, Proof) to bring the other columns in." /></p>}
      </div>
      <div className="goal-starter-paste-row work-report-actions">
        <form action={previewPastedPlan}>
          <input type="hidden" name="lang" value={language} />
          <input type="hidden" name="pasted" value={importAsPlan(result.steps, t("Imported checklist"))} />
          <button className="button" type="submit"><LocalizedText en="Turn it into a checklist with proof" /> <span aria-hidden="true">→</span></button>
        </form>
      </div>
    </div>}
  </div>;
}
