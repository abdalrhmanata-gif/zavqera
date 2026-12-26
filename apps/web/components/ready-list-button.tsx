"use client";

import { useEffect, useState } from "react";
import type { ReadyItem } from "../lib/ready-lists.mjs";
import { dayOf } from "../lib/shared-list.mjs";
import { makeShared, sharedError } from "./shared-list-client";

type Words = Record<"take" | "working" | "errorFull" | "errorLink" | "errorBusy" | "errorUnavailable", string>;

/** One press, and the reader has the list as a shared list of their own. What comes back starts today. */
export function ReadyListButton({ title, items, words: W, second = false }: { title: string; items: ReadyItem[]; words: Words; second?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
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
    const made = await makeShared(title, items.map((item) => (item.every ? { ...item, due: today } : item)), "ready", "en");
    if ("error" in made) { setError(W[sharedError(made.error)]); setBusy(false); return; }
    window.location.assign(`/l/${made.code}`);
  }
  return <>
    <button type="button" className={second ? "ask-second" : "ask-main"} aria-disabled={busy} onClick={() => void take()}>{busy ? W.working : W.take}{second && <span className="visually-hidden">: {title}</span>}</button>
    <p className="ask-error" role="alert">{error}</p>
  </>;
}
