"use client";

import { useState } from "react";
import { previewPastedPlan } from "../app/app/start/actions";
import { MEETING_EXAMPLE, MEETING_MAX_LENGTH, actionItemsAsPlan, actionItemsText, parseMeetingNotes, type ActionItem } from "../lib/meeting-actions.mjs";
import { spreadsheetText, utf16leWithBom } from "../lib/opportunity-spreadsheet.mjs";
import { LocalizedText, useLanguage, useTranslate } from "./localized-text";

/**
 * Paste meeting notes, get the action items with their owner and deadline.
 * Runs in the browser with rules only: nothing is sent anywhere until the
 * person chooses to open the list in ZAVQERA.
 */
export function MeetingActionsTool() {
  const language = useLanguage();
  const t = useTranslate();
  const [notes, setNotes] = useState("");
  const [result, setResult] = useState<{ items: ActionItem[]; skipped: number } | null>(null);
  const [copied, setCopied] = useState(false);

  function find(text: string) {
    setResult(parseMeetingNotes(text));
    setCopied(false);
  }

  async function copy() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(actionItemsText(result.items));
      setCopied(true);
    } catch { setCopied(false); }
  }

  function download() {
    if (!result) return;
    const rows = result.items.map((item, index) => [index + 1, item.task, item.owner, item.due, "", ""]);
    const headers = ["#", t("Action item"), t("Owner"), t("Deadline"), t("Done on"), t("Proof (note or link)")];
    const blob = new Blob([utf16leWithBom(spreadsheetText(headers, rows))], { type: "text/tab-separated-values;charset=utf-16le" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "zavqera-action-items.csv";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <div className="goal-starter goal-starter-paste meeting-tool">
    <label htmlFor="meeting-notes"><LocalizedText en="Your meeting notes" /></label>
    <textarea id="meeting-notes" value={notes} maxLength={MEETING_MAX_LENGTH} onChange={(event) => setNotes(event.target.value)} placeholder={t("Paste the notes, the email or the chat thread here.")} />
    <div className="goal-starter-paste-row">
      <button className="button" type="button" onClick={() => find(notes)} disabled={!notes.trim()}><LocalizedText en="Find the action items" /></button>
      <button className="button button-quiet" type="button" onClick={() => { setNotes(MEETING_EXAMPLE); find(MEETING_EXAMPLE); }}><LocalizedText en="Try an example" /></button>
    </div>
    <p className="goal-starter-note"><LocalizedText en="Free, no account needed. Your notes stay in your browser." /></p>

    {result && (result.items.length === 0
      ? <p className="error-state" role="status"><LocalizedText en="No action items found. Put each task on its own line, with who does it, for example “Sara: send the contract by Friday”." /></p>
      : <div className="meeting-result" role="status">
        <table className="meeting-table">
          <thead><tr><th scope="col">#</th><th scope="col"><LocalizedText en="Action item" /></th><th scope="col"><LocalizedText en="Owner" /></th><th scope="col"><LocalizedText en="Deadline" /></th></tr></thead>
          <tbody>{result.items.map((item, index) => <tr key={`${index}-${item.task}`}>
            <td>{index + 1}</td><td>{item.task}</td>
            <td>{item.owner || <span className="meeting-missing"><LocalizedText en="No owner" /></span>}</td>
            <td>{item.due || "–"}</td>
          </tr>)}</tbody>
        </table>
        {result.items.some((item) => !item.owner) && <p className="goal-starter-note"><LocalizedText en="Tasks without an owner are the ones that slip. Give each one a name before the meeting ends." /></p>}
        <div className="goal-starter-paste-row">
          <form action={previewPastedPlan}>
            <input type="hidden" name="lang" value={language} />
            <input type="hidden" name="pasted" value={actionItemsAsPlan(result.items, t("Meeting action items"))} />
            <button className="button" type="submit"><LocalizedText en="Track them in ZAVQERA" /> <span aria-hidden="true">→</span></button>
          </form>
          <button className="button button-quiet" type="button" onClick={copy}>{copied ? <LocalizedText en="Copied" /> : <LocalizedText en="Copy as text" />}</button>
          <button className="button button-quiet" type="button" onClick={download}><LocalizedText en="Download for Excel" /></button>
        </div>
      </div>)}
  </div>;
}
