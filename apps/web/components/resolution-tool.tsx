"use client";

import { useMemo, useState } from "react";
import { previewPastedPlan } from "../app/app/start/actions";
import { GOAL_MAX, NAME_MAX, RESOLUTION_KINDS, RESOLUTION_LABELS as L, RESOLUTION_YEAR, cleanText, receiptQuery, resolutionAsPlan, resolutionCalendar, resolutionPlan } from "../lib/resolutions.mjs";
import { ResolutionReceipt } from "./resolution-receipt";

/** A resolution in; a receipt, a 12-month plan, a share link and a calendar file out. */
export function ResolutionTool({ initial }: { initial?: { goal: string; kind: string; name: string } | null }) {
  const [goal, setGoal] = useState(initial?.goal ?? "");
  const [kind, setKind] = useState(initial?.kind ?? RESOLUTION_KINDS[0].id);
  const [name, setName] = useState(initial?.name ?? "");
  const [copied, setCopied] = useState(false);
  const example = RESOLUTION_KINDS.find((item) => item.id === kind)?.example ?? "";
  const receipt = { goal: cleanText(goal, GOAL_MAX), kind, name: cleanText(name, NAME_MAX) };
  const plan = useMemo(() => resolutionPlan(kind), [kind]);
  const shareUrl = receipt.goal ? `https://zavqera.com/resolutions/r?${receiptQuery(receipt)}` : "";
  const shareText = L.shareText(receipt.goal, RESOLUTION_YEAR);

  function downloadCalendar() {
    const blob = new Blob([resolutionCalendar(receipt, { origin: window.location.origin })], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "resolution-2027-check-ins.ics";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function copy() {
    try {
      if (navigator.share) { await navigator.share({ title: L.metaTitle, text: shareText, url: shareUrl }); return; }
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      setCopied(true);
    } catch { setCopied(false); }
  }

  return <div className="resolution-tool">
    <div className="resolution-layout">
    <div className="card resolution-form">
      <label><span>{L.goalLabel}</span><input value={goal} onChange={(event) => { setGoal(event.target.value); setCopied(false); }} maxLength={GOAL_MAX} placeholder={example} /></label>
      <fieldset className="resolution-kinds">
        <legend>{L.kindLabel}</legend>
        {RESOLUTION_KINDS.map((item) => <label key={item.id} className={item.id === kind ? "resolution-kind is-active" : "resolution-kind"}>
          <input type="radio" name="kind" value={item.id} checked={item.id === kind} onChange={() => setKind(item.id)} />{item.label}
        </label>)}
      </fieldset>
      <label><span>{L.nameLabel}</span><input value={name} onChange={(event) => setName(event.target.value)} maxLength={NAME_MAX} autoComplete="given-name" /></label>
      <p className="goal-starter-note">{L.privacy}</p>
      {receipt.goal && <a className="button resolution-jump" href="#resolution-receipt">{L.seeReceipt} <span aria-hidden="true">↓</span></a>}
    </div>

    <div className="resolution-side" id="resolution-receipt">
      {receipt.goal ? <ResolutionReceipt receipt={receipt} /> : <div className="resolution-receipt resolution-receipt-empty" aria-hidden="true"><p className="resolution-receipt-head">{L.receipt.header}</p><hr /><p className="resolution-receipt-foot">{L.emptyReceipt}</p></div>}
      {receipt.goal && <div className="resolution-actions">
        <button className="button" type="button" onClick={copy}>{copied ? L.copied : L.share}</button>
        <a className="button button-quiet" href={`https://twitter.com/intent/tweet?${new URLSearchParams({ text: shareText, url: shareUrl })}`} target="_blank" rel="noopener">{L.shareX}</a>
        <a className="button button-quiet" href={`https://www.linkedin.com/sharing/share-offsite/?${new URLSearchParams({ url: shareUrl })}`} target="_blank" rel="noopener">{L.shareLinkedIn}</a>
        <button className="button button-quiet" type="button" onClick={downloadCalendar}>{L.calendar}</button>
        <button className="button button-quiet" type="button" onClick={() => window.print()}>{L.print}</button>
      </div>}
    </div>
    </div>

    {receipt.goal && <div className="resolution-result">
      <h2>{L.planTitle}</h2>
      <div className="best-table-wrap" tabIndex={0}>
        <table className="best-table data-table">
          <thead><tr>{L.planColumns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
          <tbody>{plan.map((row) => <tr key={row.due}><th scope="row">{row.month}</th><td>{row.step}</td><td>{row.proof}</td></tr>)}</tbody>
        </table>
      </div>
      <form action={previewPastedPlan}>
        <input type="hidden" name="lang" value="en" />
        <input type="hidden" name="pasted" value={resolutionAsPlan(receipt)} />
        <button className="button" type="submit">{L.track} <span aria-hidden="true">→</span></button>
      </form>
    </div>}
  </div>;
}
