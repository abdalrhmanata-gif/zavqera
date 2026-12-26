"use client";

import { useEffect, useState } from "react";
import { SHARED_PATH, copyLink } from "../lib/shared-list.mjs";
import type { SharedList } from "../lib/shared-list.mjs";
import type { ListLanguage, ListWords } from "../lib/shared-list-words/index.mjs";
import { countMoment } from "./page-metrics";
import { callShared, rememberLists, sharedError } from "./shared-list-client";
import { SharedListSend } from "./shared-list-send";

type CopyProps = { words: ListWords; code: string; list: SharedList; ready: boolean };

/** Under a list: a link for people who should have the list, but not this one. `ready`: everything written here has been sent. */
export function SendCopy({ words: W, code, list, ready }: CopyProps) {
  const [copy, setCopy] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // The copy is the list as it was. Once the list says something else, a new link is needed.
  const says = JSON.stringify([list.title, list.items.map((item) => [item.id, item.place, item.text, item.every])]);
  useEffect(() => { setCopy(null); }, [says]);

  async function make() {
    if (busy) return;
    setError("");
    if (!ready) { setError(W.errorUnavailable); return; }
    setBusy(true);
    const made = await callShared<{ code: string }>({ action: "copy", code });
    setBusy(false);
    if (!made.code) { setError(W[sharedError(made.error ?? "")]); return; }
    setCopy(made.code);
    countMoment(`${SHARED_PATH}/copy-made`);
  }
  return <details className="sl-all sl-copy">
    <summary>{W.copyTitle}</summary>
    <p>{copy ? W.copyWho : W.copyText}</p>
    {copy
      ? <SharedListSend words={W} link={copyLink(copy)} title={list.title} say={W.copyMessage} />
      : <button type="button" className="ask-second" aria-disabled={busy} onClick={() => void make()}>{busy ? W.working : W.copyMake}</button>}
    <p className="ask-error" role="alert">{error}</p>
  </details>;
}

/** On the copy itself: one button, and the reader has a list. */
export function TakeCopy({ words: W, code, lang }: { words: ListWords; code: string; lang: ListLanguage }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function take() {
    if (busy) return;
    setBusy(true);
    setError("");
    const made = await callShared<{ code: string; title: string }>({ action: "take", code, lang });
    if (!made.code) { setError(W[sharedError(made.error ?? "")]); setBusy(false); return; }
    rememberLists([{ code: made.code, title: made.title ?? "" }]);
    countMoment(`${SHARED_PATH}/copy-taken`);
    window.location.assign(`/l/${made.code}`);
  }
  // Coming back with the browser's button shows the page as it was left: with the button waiting.
  useEffect(() => {
    const back = (event: PageTransitionEvent) => { if (event.persisted) setBusy(false); };
    window.addEventListener("pageshow", back);
    return () => window.removeEventListener("pageshow", back);
  }, []);
  return <div className="sl-finish">
    <button type="button" className="ask-main" aria-disabled={busy} onClick={() => void take()}>{busy ? W.working : W.copyTake}</button>
    <p>{W.copyTakeText} {W.small}</p>
    <p className="ask-error" role="alert">{error}</p>
  </div>;
}
