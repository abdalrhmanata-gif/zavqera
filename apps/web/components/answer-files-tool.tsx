"use client";

import { Fragment, useEffect, useMemo, useState, type ClipboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ANSWER_FILES as W, ANSWER_FILES_PATH, CREDIT_LINE, CREDIT_LINK, blocksOfPaste, blocksOfText, documentOf, fileOf, isRtl, plain, stepsOf, textOfBlocks, type AnswerBlock, type AnswerRun } from "../lib/answer-files.mjs";
import { countMoment } from "./page-metrics";

function Runs({ runs }: { runs: AnswerRun[] }) {
  return <>{runs.map((run, index) => {
    if (run.br) return <br key={index} />;
    let out: ReactNode = run.t;
    if (run.c) out = <code>{out}</code>;
    if (run.i) out = <em>{out}</em>;
    if (run.b) out = <strong>{out}</strong>;
    if (run.a) out = <a href={run.a} target="_blank" rel="noopener noreferrer nofollow">{out}</a>;
    return <Fragment key={index}>{out}</Fragment>;
  })}</>;
}
const side = (text: string) => (isRtl(text) ? "rtl" : "ltr");

/** The answer as the file will show it. Every word is text, never HTML. */
function Sheet({ blocks }: { blocks: AnswerBlock[] }) {
  return <>{blocks.map((block, index) => {
    if (block.type === "hr") return <hr key={index} />;
    if (block.type === "code") return <pre key={index} dir="ltr">{block.text}</pre>;
    if (block.type === "table") return <table key={index} dir={side(block.rows.flat().map(plain).join(" "))}>
      <tbody>{block.rows.map((row, down) => <tr key={down}>{row.map((cell, at) => down ? <td key={at}><Runs runs={cell} /></td> : <th key={at}><Runs runs={cell} /></th>)}</tr>)}</tbody>
    </table>;
    const dir = side(plain(block.runs));
    if (block.type === "h") {
      const Heading = `h${Math.min(block.level + 1, 6)}` as "h2" | "h3" | "h4" | "h5" | "h6";
      return <Heading key={index} dir={dir}><Runs runs={block.runs} /></Heading>;
    }
    if (block.type === "li") return <div key={index} dir={dir} className="answer-item" style={{ marginInlineStart: block.depth * 24 }}><span>{block.mark}</span><div><Runs runs={block.runs} /></div></div>;
    return <p key={index} dir={dir} style={block.depth ? { marginInlineStart: block.depth * 24 } : undefined}><Runs runs={block.runs} /></p>;
  })}</>;
}

// Paste, look, save. Nothing leaves the browser: the counter only learns that
// a file was saved, never of what.
export function AnswerFilesTool() {
  const [text, setText] = useState("");
  const [credit, setCredit] = useState(true);
  const [message, setMessage] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const blocks = useMemo(() => blocksOfText(text), [text]);
  const steps = useMemo(() => stepsOf(blocks), [blocks]);
  const doc = useMemo(() => documentOf(blocks, credit), [blocks, credit]);

  function put(next: string) { setText(next); setMessage(""); }

  function paste(event: ClipboardEvent<HTMLTextAreaElement>) {
    // Text put between other text is ordinary typing; a paste into an empty
    // or fully selected box, or at its end, brings the looks along, written
    // as Markdown so that they survive a change by hand.
    const box = event.currentTarget;
    const whole = box.selectionStart === 0 && box.selectionEnd === text.length;
    const atEnd = !whole && box.selectionStart === text.length;
    const html = event.clipboardData.getData("text/html");
    const plainText = event.clipboardData.getData("text/plain");
    if (!html || !plainText || (!whole && !atEnd)) return;
    event.preventDefault();
    const found = textOfBlocks(blocksOfPaste(new DOMParser().parseFromString(html, "text/html").body, plainText));
    put(whole ? found : `${text.trimEnd()}\n\n${found}`);
  }

  function save(format: "docx" | "xlsx") {
    try {
      const file = fileOf(doc, format);
      const url = URL.createObjectURL(new Blob([file.bytes], { type: file.type }));
      const link = document.createElement("a");
      link.href = url;
      link.download = file.name;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      setMessage(W.saved);
      countMoment(`${ANSWER_FILES_PATH}/saved`);
    } catch {
      setMessage(W.failed);
    }
  }

  /** The browser names the PDF after the page, so the page takes the answer's name meanwhile. */
  function print() {
    const before = document.title;
    document.title = doc.title;
    document.body.classList.add("printing-answer");
    window.addEventListener("afterprint", () => {
      document.title = before;
      document.body.classList.remove("printing-answer");
    }, { once: true });
    setMessage(W.pdfHint);
    countMoment(`${ANSWER_FILES_PATH}/saved`);
    window.print();
  }

  /** Opens the steps on /try, which sends them to our server to be read. The line beside the button says so. */
  function openSteps() {
    let binary = "";
    new TextEncoder().encode([`# ${doc.title}`, ...steps.map((step) => `- ${step}`)].join("\n").slice(0, 6000)).forEach((byte) => { binary += String.fromCharCode(byte); });
    window.location.assign(`/try/import#t=${btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}`);
  }

  const none = !blocks.length;
  return <section className="tidy-tool answer-tool">
    <div className="tidy-side">
      <label htmlFor="answer-text">{W.input}</label>
      <textarea id="answer-text" dir="auto" value={text} placeholder={W.placeholder} onPaste={paste} onChange={(event) => put(event.target.value)} />
      {text
        ? <button type="button" className="button button-quiet" onClick={() => put("")}>{W.clear}</button>
        : <button type="button" className="button button-quiet" onClick={() => put(W.exampleText)}>{W.example}</button>}
    </div>
    <div className="tidy-side">
      <h2 id="answer-result">{W.output}</h2>
      {none
        ? <p className="tidy-result tidy-empty">{W.empty}</p>
        : <div className="tidy-result" role="region" aria-labelledby="answer-result" tabIndex={0}><Sheet blocks={blocks} /></div>}
      <div className="answer-save">
        <button type="button" className="button" disabled={none} onClick={print}>{W.pdf}</button>
        <button type="button" className="button" disabled={none} onClick={() => save("docx")}>{W.word}</button>
        <button type="button" className="button" disabled={none} onClick={() => save("xlsx")}>{W.excel}</button>
      </div>
      <label className="answer-credit"><input type="checkbox" checked={credit} onChange={(event) => setCredit(event.target.checked)} /> {W.credit}</label>
      <p className="goal-starter-note" role="status">{message || W.privacy}</p>
      {steps.length > 2 && <p className="goal-starter-note">{W.steps.replace("{n}", String(steps.length))} <button type="button" className="tidy-link" onClick={openSteps}>{W.stepsLink}</button></p>}
    </div>
    {ready && !none && createPortal(<div className="answer-paper" aria-hidden="true">
      {blocks[0].type !== "h" && <h1 dir={side(doc.title)}>{doc.title}</h1>}
      <Sheet blocks={blocks} />
      {credit && <p className="answer-made"><a href={CREDIT_LINK}>{CREDIT_LINE}</a></p>}
    </div>, document.body)}
  </section>;
}
