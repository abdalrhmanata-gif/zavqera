"use client";

import { useState } from "react";
import { LIST_ERRORS, LIST_WORDS as W } from "../lib/live-list.mjs";
import { makeList } from "./live-list-client";
import { useTranslate } from "./localized-text";

type From = { plan: string; title: string; via: "try" } | { copy: string; via: "copy" } | { checklist: string; via: "library" };

/** One press on steps already on the screen: a plan on /try, another list, or one of our checklists. */
export function LiveListButton({ from, label, className }: { from: From; label: string; className: string }) {
  const t = useTranslate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function make() {
    if (busy) return;
    setBusy(true);
    setError("");
    const problem = await makeList(from);
    if (problem) { setError(LIST_ERRORS[problem] ?? W.errorUnavailable); setBusy(false); }
  }
  return <>
    <button type="button" className={className} aria-disabled={busy} onClick={() => void make()}>{t(busy ? W.working : label)}</button>
    <p className="ask-error" role="alert">{error && t(error)}</p>
  </>;
}
