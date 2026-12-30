"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CHATGPT_PLUGIN_URL } from "../lib/assistant-links.mjs";
import { LIST_ERRORS, LIST_NAME_MAX, LIST_NOTE_MAX, LIST_PATH, LIST_WORDS as W, listLink } from "../lib/live-list.mjs";
import type { LiveList, LiveTick } from "../lib/live-list.mjs";
import { callList, forgetList, saveName, savedLists, savedName } from "./live-list-client";
import { LiveListButton } from "./live-list-button";
import { fill, useTranslate } from "./localized-text";
import { countMoment } from "./page-metrics";

const LOOK_EVERY = 10_000;
type Open = { step: number; kind: "detail" | "untick" } | null;

/** One list, seen and ticked by everybody who has its link. */
export function LiveListView({ code, initial, children }: { code: string; initial: LiveList; children?: React.ReactNode }) {
  const t = useTranslate();
  const [list, setList] = useState(initial);
  const [own, setOwn] = useState(false);
  const [name, setName] = useState("");
  const [open, setOpen] = useState<Open>(null);
  const [error, setError] = useState("");
  const [gone, setGone] = useState(false);
  // Ticks on their way to the server. While there are any, a look at the
  // server would show an older list than the person has made.
  const sending = useRef(0);
  const counted = useRef(false);

  useEffect(() => {
    setOwn(savedLists().some((item) => item.code === code));
    setName(savedName());
  }, [code]);

  const look = useCallback(async () => {
    if (sending.current) return;
    const seen = await callList<{ list: LiveList }>({ action: "look", code });
    if (sending.current) return;
    if (seen.list) setList(seen.list);
    else if (seen.error === "NOT_FOUND") { forgetList(code); setGone(true); }
  }, [code]);

  useEffect(() => {
    if (gone) return;
    const seen = () => { if (document.visibilityState === "visible") void look(); };
    const timer = window.setInterval(seen, LOOK_EVERY);
    document.addEventListener("visibilitychange", seen);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", seen); };
  }, [gone, look]);

  async function send(step: number, done: boolean, who: string, note: string) {
    setError("");
    // Shown at once; the server's list replaces it, or it is taken back.
    const before = list.ticks.find((tick) => tick.step === step);
    const put = (tick: LiveTick | undefined) => setList((now) => ({ ...now, ticks: [...now.ticks.filter((item) => item.step !== step), ...(tick ? [tick] : [])] }));
    put(done ? { step, who: who || before?.who || null, note: note || before?.note || null, at: before?.at ?? new Date().toISOString() } : undefined);
    sending.current += 1;
    const result = await callList<{ list: LiveList }>({ action: "tick", code, step, done, who, note });
    sending.current -= 1;
    if (result.list) {
      if (!sending.current) setList(result.list);
      if (done && !counted.current) { counted.current = true; countMoment(`${LIST_PATH}/ticked`); }
      return true;
    }
    put(before);
    setError(LIST_ERRORS[result.error ?? ""] ?? W.errorUnavailable);
    if (result.error === "NOT_FOUND") setGone(true);
    return false;
  }

  async function keep(step: number, who: string, note: string) {
    if (await send(step, true, who, note)) { setName(who); saveName(who); setOpen(null); }
  }

  function press(step: number, tick: LiveTick | undefined) {
    if (!tick) {
      void send(step, true, name, "");
      // The first tick asks for a name once; after that the name is known.
      setOpen(name ? null : { step, kind: "detail" });
    } else if (!tick.note && (!tick.who || tick.who === name)) {
      void send(step, false, "", "");
      setOpen(null);
    } else setOpen({ step, kind: "untick" });
  }

  if (gone) return <section className="ask-card"><h1>{t(W.goneTitle)}</h1><p>{t(W.goneText)}</p><a className="ask-main" href={LIST_PATH}>{t(W.loopNew)}</a></section>;

  const count = list.steps.length;
  const done = list.ticks.length;
  const all = done === count;
  const share = <ListSend code={code} title={list.title} ready={own && done === 0} />;

  return <>
    <section className="ask-card live-list">
      <h1 dir="auto">{list.title}</h1>
      <p className="live-count" role="status">{all && <><span aria-hidden="true">✓ </span>{t(W.allDone)} · </>}{fill(t(W.progress), { done, count })}</p>
      <div className="live-bar" aria-hidden="true"><span style={{ inlineSize: `${(done / count) * 100}%` }} /></div>
      {own && done === 0 ? share : !all && <p className="ask-hint">{t(W.hint)}</p>}
      <ol className="live-steps">
        {list.steps.map((text, index) => {
          const step = index + 1;
          const tick = list.ticks.find((item) => item.step === step);
          const here = open?.step === step ? open.kind : null;
          return <li key={step} className={tick ? "live-done" : undefined}>
            <button type="button" role="checkbox" aria-checked={Boolean(tick)} className="live-tick" onClick={() => press(step, tick)}>
              <span className="live-box" aria-hidden="true">{tick ? "✓" : ""}</span>
              <span className="live-text" dir="auto">{text}</span>
            </button>
            {tick && here !== "detail" && <div className="live-by">
              {tick.who && <strong><bdi>{tick.who}</bdi></strong>}
              {tick.at && <TickTime at={tick.at} />}
              {tick.note && <span className="live-note" dir="auto">{tick.note}</span>}
              {!here && !tick.note && (!tick.who || tick.who === name) && <button type="button" className="ask-text" onClick={() => setOpen({ step, kind: "detail" })}>{t(tick.who ? W.addNote : W.detail)}</button>}
            </div>}
            {tick && here === "detail" && <TickDetail name={name} note={tick.note ?? ""} onClose={() => setOpen(null)} onSave={(who, note) => void keep(step, who, note)} />}
            {tick && here === "untick" && <div className="live-by">
              <span>{t(W.untick)}</span>
              <button type="button" className="ask-second" onClick={() => { void send(step, false, "", ""); setOpen(null); }}>{t(W.untickYes)}</button>
              <button type="button" className="ask-text" onClick={() => setOpen(null)}>{t(W.keep)}</button>
            </div>}
          </li>;
        })}
      </ol>
      <p className="ask-error" role="alert">{error && t(error)}</p>
      {!(own && done === 0) && share}
    </section>
    <section className="ask-turn">
      <h2>{t(W.loopTitle)}</h2>
      <p>{t(W.loopText)}</p>
      <a className="ask-main" href={`${LIST_PATH}?from=list`}>{t(W.loopNew)}</a>
      <a className="ask-second" href={CHATGPT_PLUGIN_URL} target="_blank" rel="noopener noreferrer" onClick={() => countMoment(`${LIST_PATH}/chatgpt`)}>{t(W.loopChatgpt)}</a>
      <LiveListButton from={{ copy: code, via: "copy" }} label={W.loopCopy} className="ask-text live-again" />
    </section>
    {children}
    <div className="ask-quiet">
      <p>{t(W.careful)}</p>
      <p>{t(W.whoSees)} <a href={`mailto:hello@zavqera.com?subject=${encodeURIComponent(`Report: list ${code}`)}`}>{t(W.report)}</a></p>
    </div>
  </>;
}

/** When a step was ticked, in the reader's own time zone, so only in the browser. */
function TickTime({ at }: { at: string }) {
  const [text, setText] = useState("");
  useEffect(() => {
    const date = new Date(at);
    if (Number.isNaN(date.getTime())) return;
    const today = date.toDateString() === new Date().toDateString();
    setText(new Intl.DateTimeFormat(document.documentElement.lang || "en", today ? { timeStyle: "short" } : { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(date));
  }, [at]);
  return text ? <time dateTime={at}>{text}</time> : null;
}

type TickDetailProps = { name: string; note: string; onSave(who: string, note: string): void; onClose(): void };
function TickDetail({ name, note, onSave, onClose }: TickDetailProps) {
  const t = useTranslate();
  const [who, setWho] = useState(name);
  const [what, setWhat] = useState(note);
  return <form className="live-detail" onSubmit={(event) => { event.preventDefault(); onSave(who.replace(/\s+/g, " ").trim(), what.replace(/\s+/g, " ").trim()); }}>
    <label><span>{t(W.who)}</span><input value={who} onChange={(event) => setWho(event.target.value)} maxLength={LIST_NAME_MAX} autoComplete="given-name" dir={who ? "auto" : undefined} /></label>
    <label><span>{t(W.note)}</span><input value={what} onChange={(event) => setWhat(event.target.value)} maxLength={LIST_NOTE_MAX} autoComplete="off" dir={what ? "auto" : undefined} /></label>
    <div>
      <button type="submit" className="ask-second">{t(W.save)}</button>
      <button type="button" className="ask-text" onClick={onClose}>{t(W.back)}</button>
    </div>
  </form>;
}

function ListSend({ code, title, ready }: { code: string; title: string; ready: boolean }) {
  const t = useTranslate();
  const [copied, setCopied] = useState<"yes" | "no" | null>(null);
  const [native, setNative] = useState(false);
  const link = listLink(code);
  const message = `${fill(t(W.message), { title })} ${link}`;
  useEffect(() => { setNative(typeof navigator.share === "function"); }, []);

  async function copy() {
    try { await navigator.clipboard.writeText(link); setCopied("yes"); } catch { setCopied("no"); }
  }
  async function send() {
    try { await navigator.share({ text: message }); }
    catch (problem) { if (!(problem instanceof DOMException && problem.name === "AbortError")) await copy(); }
  }
  return <div className="ask-send">
    {ready && <p className="ask-ready">{t(W.ready)}</p>}
    <div className="ask-ways">
      {native && <button type="button" className={ready ? "ask-main" : "ask-second"} onClick={() => void send()}>{t(W.send)}</button>}
      <button type="button" className={ready && !native ? "ask-main" : "ask-second"} onClick={() => void copy()}><span aria-live="polite">{copied === "yes" ? t(W.copied) : t(W.copy)}</span></button>
      <a className="ask-second" href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">{"WhatsApp"}</a>
      <a className="ask-second" href={`mailto:?body=${encodeURIComponent(message)}`}>{t("Email")}</a>
    </div>
    {copied === "no" && <p>{t(W.copyFailed)} <bdi dir="ltr">{link}</bdi></p>}
  </div>;
}
