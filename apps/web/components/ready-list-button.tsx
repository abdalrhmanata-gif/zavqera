"use client";

import { useEffect, useState } from "react";
import type { ReadyItem } from "../lib/ready-lists.mjs";
import { SHARED_LIMITS, dayOf, namesIn, shareOut } from "../lib/shared-list.mjs";
import { makeShared, sharedError } from "./shared-list-client";

type Words = Record<"take" | "working" | "errorFull" | "errorLink" | "errorBusy" | "errorUnavailable", string>;

/** One press, and the reader has the list as a shared list of their own. What comes back starts today. */
export function ReadyListButton({ title, items, words: W, second = false, names }: { title: string; items: ReadyItem[]; words: Words; second?: boolean; names?: { label: string; example: string } }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  // Coming back with the browser's button shows the page as it was left.
  useEffect(() => {
    const back = (event: PageTransitionEvent) => { if (event.persisted) setBusy(false); };
    window.addEventListener("pageshow", back);
    return () => window.removeEventListener("pageshow", back);
  }, []);
  async function take() {
    if (busy) return;
    setBusy(true);
    setError("");
    const today = dayOf();
    const people = namesIn(text);
    const turns = new Map(people.length ? shareOut(items.map((item, index) => ({ ...item, id: String(index) })), people).map((change) => [change.id, change.person ?? undefined]) : []);
    const made = await makeShared(title, items.map((item, index) => (item.every ? { ...item, due: today, person: turns.get(String(index)) } : item)), "ready", "en");
    if ("error" in made) { setError(W[sharedError(made.error)]); setBusy(false); return; }
    window.location.assign(`/l/${made.code}`);
  }
  return <>
    {names && <label className="ready-names"><span>{names.label}</span><input value={text} onChange={(event) => setText(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") void take(); }} maxLength={SHARED_LIMITS.names} placeholder={names.example} autoComplete="off" /></label>}
    <button type="button" className={second ? "ask-second" : "ask-main"} aria-disabled={busy} onClick={() => void take()}>{busy ? W.working : W.take}{second && <span className="visually-hidden">: {title}</span>}</button>
    <p className="ask-error" role="alert">{error}</p>
  </>;
}
