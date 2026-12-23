"use client";

import { useMemo, useRef, useState } from "react";
import { TIDY_PASTE as W, tidySteps, tidyToHtml } from "../lib/tidy-paste.mjs";
import { countMoment } from "./page-metrics";

// Paste, look, copy. Nothing leaves the browser: the counter only learns that
// a copy was made, never of what.
export function TidyPasteTool() {
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");
  const result = useRef<HTMLDivElement>(null);
  const html = useMemo(() => (text.trim() ? tidyToHtml(text) : ""), [text]);
  const steps = useMemo(() => (text.trim() ? tidySteps(text) : []), [text]);

  async function copy() {
    if (!result.current) return;
    try {
      await navigator.clipboard.write([new ClipboardItem({
        "text/html": new Blob([html], { type: "text/html" }),
        "text/plain": new Blob([result.current.innerText], { type: "text/plain" }),
      })]);
      setMessage(W.copied);
      countMoment("/tidy-paste/copied");
    } catch {
      setMessage(W.copyFailed);
    }
  }

  /** Opens the steps on /try, which sends them to our server to be read. The line beside the button says so. */
  function openSteps() {
    let binary = "";
    new TextEncoder().encode(steps.map((step) => `- ${step}`).join("\n").slice(0, 6000)).forEach((byte) => { binary += String.fromCharCode(byte); });
    window.location.assign(`/try/import#t=${btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}`);
  }

  return <section className="tidy-tool">
    <div className="tidy-side">
      <label htmlFor="tidy-text">{W.input}</label>
      <textarea id="tidy-text" dir="auto" value={text} placeholder={W.placeholder} onChange={(event) => { setText(event.target.value); setMessage(""); }} />
      <button type="button" className="button button-quiet" onClick={() => { setText(W.exampleText); setMessage(""); }}>{W.example}</button>
    </div>
    <div className="tidy-side">
      <h2 id="tidy-result">{W.output}</h2>
      {html
        ? <div ref={result} className="tidy-result" role="region" aria-labelledby="tidy-result" tabIndex={0} dangerouslySetInnerHTML={{ __html: html }} />
        : <p className="tidy-result tidy-empty">{W.empty}</p>}
      <button type="button" className="button" disabled={!html} onClick={copy}>{W.copy}</button>
      <p className="goal-starter-note" role="status">{message || W.privacy}</p>
      {steps.length > 2 && <p className="goal-starter-note">{W.steps.replace("{n}", String(steps.length))} <button type="button" className="tidy-link" onClick={openSteps}>{W.stepsLink}</button></p>}
    </div>
  </section>;
}
