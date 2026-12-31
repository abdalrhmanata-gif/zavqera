"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ASK_ERRORS, ASK_PATH, ASK_WORDS as W, NOTE_MAX, askAnswerText, askLink, askStateKey } from "../lib/ask.mjs";
import type { Ask, AskKind, AskState } from "../lib/ask.mjs";
import { CHATGPT_PLUGIN_URL } from "../lib/assistant-links.mjs";
import { AskGmailButton } from "./ask-gmail-button";
import { callAsk, forgetAsk, savedAsks } from "./ask-client";
import { fill, useTranslate } from "./localized-text";
import { countMoment } from "./page-metrics";
import { PlanDay } from "./plan-dates-client";

const MARKS: Record<AskState, string> = { waiting: "…", doing: "→", done: "✓", cannot: "×" };
const LOOK_EVERY = 12_000;

/** One request, seen by whoever made it or by whoever was asked. `kind` is there when an assistant made it. */
export function AskView({ code, initial, kind }: { code: string; initial: Ask; kind: AskKind | null }) {
  const t = useTranslate();
  const [ask, setAsk] = useState(initial);
  // Unknown until this browser's own list has been read.
  const [secret, setSecret] = useState<string | null | undefined>(undefined);
  const [step, setStep] = useState<"done" | "doing" | "cannot" | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [gone, setGone] = useState(false);
  const [answered, setAnswered] = useState(false);
  const status = useRef<HTMLParagraphElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);

  // "#watch" is the link the Google add-on gives whoever asked: only to look.
  const [watching, setWatching] = useState(false);
  useEffect(() => {
    const own = savedAsks().find((item) => item.code === code)?.secret ?? null;
    setSecret(own);
    setWatching(Boolean(own) || window.location.hash === "#watch");
    // The buttons in an email end in the answer they stand for. They choose it
    // here and no more: mail filters open every link, so a link never answers.
    const chosen = window.location.hash.slice(1);
    if (!own && (chosen === "done" || chosen === "doing" || chosen === "cannot") && chosen !== initial.state) setStep(chosen);
  }, [code, initial.state]);
  useEffect(() => { if (step) field.current?.focus(); }, [step]);
  useEffect(() => { if (answered) status.current?.focus(); }, [answered]);

  const look = useCallback(async () => {
    const seen = await callAsk<{ ask: Ask }>({ action: "look", code });
    if (seen.ask) setAsk(seen.ask);
    else if (seen.error === "NOT_FOUND") setGone(true);
  }, [code]);

  // Whoever asked keeps the page open and waits; nobody else needs the news.
  useEffect(() => {
    if (!watching || ask.state === "done" || gone) return;
    const timer = window.setInterval(() => { if (document.visibilityState === "visible") void look(); }, LOOK_EVERY);
    const back = () => { if (document.visibilityState === "visible") void look(); };
    document.addEventListener("visibilitychange", back);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", back); };
  }, [watching, ask.state, gone, look]);

  async function reply(state: Exclude<AskState, "waiting">) {
    if (busy) return;
    setBusy(true);
    setError("");
    const result = await callAsk<{ result: string }>({ action: "answer", code, state, note: state === "doing" ? "" : note });
    setBusy(false);
    if (result.error) {
      setError(ASK_ERRORS[result.error] ?? W.errorUnavailable);
      if (result.error === "ALREADY") void look();
      if (result.error === "NOT_FOUND") setGone(true);
      return;
    }
    setAsk({ ...ask, state, note: state === "doing" ? null : note.replace(/\s+/g, " ").trim() || null, answeredAt: new Date().toISOString() });
    setStep(null);
    setAnswered(true);
    countMoment(`${ASK_PATH}/answered`);
  }

  if (gone) return <section className="ask-card"><h1>{t(W.goneTitle)}</h1><p>{t(W.goneText)}</p><Link className="ask-main" href={ASK_PATH} prefetch={false}>{t(W.turnButton)}</Link></section>;

  const stateBox = <div className={`ask-state ask-state-${ask.state}`}>
    <span className="ask-mark" aria-hidden="true">{MARKS[ask.state]}</span>
    <div>
      <p ref={status} tabIndex={-1} role="status">{t(askStateKey(ask.state, kind))}</p>
      {ask.note && <p className="ask-note"><bdi>{ask.note}</bdi></p>}
    </div>
  </div>;
  const request = <>
    <h1><bdi>{ask.what}</bdi></h1>
    {(ask.due || ask.proof) && <dl className="ask-facts">
      {ask.due && <div><dt>{t(W.by)}</dt><dd><PlanDay value={ask.due} /></dd></div>}
      {ask.proof && <div><dt>{t(W.wants)}</dt><dd><bdi>{ask.proof}</bdi></dd></div>}
    </dl>}
  </>;

  if (watching) return <section className="ask-card">
    {request}
    {stateBox}
    {ask.state === "done"
      ? <Link className="ask-main" href={ASK_PATH} prefetch={false}>{t(W.another)}</Link>
      : <AskSend code={code} asker={ask.asker} waiting={ask.state === "waiting"} own={Boolean(secret)} kind={kind} />}
    {secret && <AskDelete code={code} secret={secret} onGone={() => { forgetAsk(code); setGone(true); }} />}
  </section>;

  const open = ask.state !== "done";
  const yesNo = kind === "yes_no";
  return <>
    <section className="ask-card">
      <p className="ask-from">{fill(t(W.asksYou), { name: ask.asker })}</p>
      {request}
      {(ask.state !== "waiting") && stateBox}
      {answered && <p className="ask-sent">{fill(t(W.sent), { name: ask.asker })}</p>}
      {answered && <AskTell code={code} ask={ask} kind={kind} />}
      {open && !step && secret === null && kind !== "text" && <div className="ask-buttons">
        <button type="button" className="ask-yes" onClick={() => { setError(""); setStep("done"); }}><span aria-hidden="true">✓</span>{t(yesNo ? W.yes : W.done)}</button>
        {ask.state !== "doing" && <button type="button" className="ask-onit" aria-disabled={busy} onClick={() => void reply("doing")}><span aria-hidden="true">{yesNo ? "?" : "→"}</span>{t(yesNo ? W.notSure : W.onIt)}</button>}
        {ask.state !== "cannot" && <button type="button" className="ask-no" onClick={() => { setError(""); setStep("cannot"); }}><span aria-hidden="true">×</span>{t(yesNo ? W.no : W.cannot)}</button>}
      </div>}
      {open && !step && secret === null && kind === "text" && !answered && <form className="ask-form" onSubmit={(event) => { event.preventDefault(); void reply("done"); }}>
        <label><span>{t(W.yourAnswer)}</span><textarea rows={3} required value={note} maxLength={NOTE_MAX} onChange={(event) => setNote(event.target.value)} /></label>
        <button type="submit" className="ask-main" aria-disabled={busy}>{t(busy ? W.working : W.send)}</button>
        {ask.state !== "cannot" && <button type="button" className="ask-text" onClick={() => { setError(""); setNote(""); setStep("cannot"); }}>{t(W.noAnswer)}</button>}
      </form>}
      {open && step && <form className="ask-form" onSubmit={(event) => { event.preventDefault(); void reply(step); }}>
        {step === "doing"
          ? <p className="ask-chosen"><span aria-hidden="true">→</span>{t(W.onIt)}</p>
          : <label><span>{yesNo && <><b className="ask-picked">{step === "done" ? t(W.yes) : t(W.no)}</b> </>}{yesNo ? t(W.noteMore) : step === "done" ? t(W.noteDone) : t(W.noteCannot)}</span><textarea ref={field} rows={2} value={note} maxLength={NOTE_MAX} onChange={(event) => setNote(event.target.value)} /></label>}
        <button type="submit" className="ask-main" aria-disabled={busy}>{t(busy ? W.working : W.send)}</button>
        <button type="button" className="ask-text" onClick={() => setStep(null)}>{t(W.back)}</button>
      </form>}
      <p className="ask-error" role="alert">{error && t(error)}</p>
    </section>
    {(answered || !open) && <section className="ask-turn">
      <h2>{t(W.turnTitle)}</h2>
      <p>{t(W.turnText)}</p>
      <a className="ask-main" href={`${ASK_PATH}?from=turn`} onClick={() => countMoment(`${ASK_PATH}/turn`)}>{t(W.turnButton)}</a>
      {kind
        ? <a className="ask-second" href={CHATGPT_PLUGIN_URL} target="_blank" rel="noopener noreferrer" onClick={() => countMoment(`${ASK_PATH}/chatgpt`)}>{t(W.turnChatgpt)}</a>
        : <AskGmailButton className="ask-second" />}
    </section>}
    <div className="ask-quiet">
      {open && <p>{t(W.careful)}</p>}
      <p>{t(W.whoSees)} <a href={`mailto:hello@zavqera.com?subject=${encodeURIComponent(`Report: request ${code}`)}`}>{t(W.report)}</a></p>
    </div>
  </>;
}

/** Something to pass on, through the phone's own sheet, the clipboard, WhatsApp or email. */
function AskWays({ code, message, subject, copyText, sendLabel, copyLabel, onUse }: { code: string; message: string; subject?: string; copyText: string; sendLabel: string; copyLabel: string; onUse?: () => void }) {
  const t = useTranslate();
  const [copied, setCopied] = useState<"yes" | "no" | null>(null);
  const [native, setNative] = useState(false);
  useEffect(() => { setNative(typeof navigator.share === "function"); }, []);

  async function copy() {
    try { await navigator.clipboard.writeText(copyText); setCopied("yes"); onUse?.(); } catch { setCopied("no"); }
  }
  async function send() {
    try { await navigator.share({ text: message }); onUse?.(); }
    catch (problem) { if (!(problem instanceof DOMException && problem.name === "AbortError")) await copy(); }
  }
  return <>
    <div className="ask-ways">
      {native && <button type="button" className="ask-main" onClick={() => void send()}>{sendLabel}</button>}
      <button type="button" className={native ? "ask-second" : "ask-main"} onClick={() => void copy()}><span aria-live="polite">{copied === "yes" ? t(W.copied) : copyLabel}</span></button>
      <a className="ask-second" href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" onClick={onUse}>{"WhatsApp"}</a>
      <a className="ask-second" href={`mailto:?${subject ? `subject=${encodeURIComponent(subject)}&` : ""}body=${encodeURIComponent(message)}`} onClick={onUse}>{t("Email")}</a>
    </div>
    {copied === "no" && <p>{t(W.copyFailed)} <bdi dir="ltr">{askLink(code)}</bdi></p>}
  </>;
}

/** The link to the request, for whoever made it. */
function AskSend({ code, asker, waiting, own, kind }: { code: string; asker: string; waiting: boolean; own: boolean; kind: AskKind | null }) {
  const t = useTranslate();
  const link = askLink(code, undefined, kind);
  return <div className="ask-send">
    {waiting && <p className="ask-ready">{t(W.ready)}</p>}
    <AskWays code={code} message={`${fill(t(W.message), { name: asker })} ${link}`} copyText={link} sendLabel={t(W.sendLink)} copyLabel={t(W.copy)} />
    <p className="ask-hint">{t(W.watch)}{own && <> {t(W.whereAnswer)}</>}</p>
    <p><Link href={ASK_PATH} prefetch={false}>{t(W.another)}</Link></p>
  </div>;
}

/**
 * The answer, for whoever just gave it. We don't know how the question
 * reached them and hold no address, so they send it back themselves.
 */
function AskTell({ code, ask, kind }: { code: string; ask: Ask; kind: AskKind | null }) {
  const t = useTranslate();
  const counted = useRef(false);
  const state = t(askStateKey(ask.state, kind));
  const message = askAnswerText({ state, what: ask.what, note: ask.note, code, kind });
  return <div className="ask-send ask-tell">
    <p>{fill(t(W.tellText), { name: ask.asker })}</p>
    <AskWays code={code} message={message} subject={`${state}: ${ask.what}`} copyText={message} sendLabel={fill(t(W.tell), { name: ask.asker })} copyLabel={t(W.copyAnswer)}
      onUse={() => { if (!counted.current) { counted.current = true; countMoment(`${ASK_PATH}/told`); } }} />
  </div>;
}

function AskDelete({ code, secret, onGone }: { code: string; secret: string; onGone: () => void }) {
  const t = useTranslate();
  const [sure, setSure] = useState(false);
  const [error, setError] = useState("");
  async function remove() {
    const result = await callAsk<{ deleted: boolean }>({ action: "delete", code, secret });
    if (result.error) setError(W.errorUnavailable);
    else onGone();
  }
  return <div className="ask-delete">
    {sure
      ? <><button type="button" className="ask-text" onClick={() => void remove()}>{t(W.removeSure)}</button> <button type="button" className="ask-text" onClick={() => setSure(false)}>{t(W.keep)}</button></>
      : <button type="button" className="ask-text" onClick={() => setSure(true)}>{t(W.remove)}</button>}
    <p className="ask-error" role="alert">{error && t(error)}</p>
  </div>;
}
