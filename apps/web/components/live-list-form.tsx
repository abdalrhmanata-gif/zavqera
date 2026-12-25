"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LIST_ERRORS, LIST_TITLE_MAX, LIST_WORDS as W } from "../lib/live-list.mjs";
import { PASTE_MAX_LENGTH, pastedName } from "../lib/pasted-plan.mjs";
import { makeList, savedLists } from "./live-list-client";
import type { SavedList } from "./live-list-client";
import { useTranslate } from "./localized-text";

/** A name and some lines in; a list with its own link out. */
export function LiveListForm() {
  const t = useTranslate();
  const [title, setTitle] = useState("");
  const [steps, setSteps] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [mine, setMine] = useState<SavedList[]>([]);
  useEffect(() => { setMine(savedLists()); }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    // Somebody who came from another person's list arrives with ?from=list.
    const via = new URLSearchParams(window.location.search).get("from") === "list" ? "list" : "web";
    const problem = await makeList({ title, steps, via });
    if (problem) { setError(LIST_ERRORS[problem] ?? W.errorUnavailable); setBusy(false); }
  }

  // A list pasted into the empty form often brings its own name.
  function nameFrom(event: React.ClipboardEvent<HTMLTextAreaElement>) {
    if (title.trim() || steps.trim()) return;
    setTitle(pastedName(event.clipboardData.getData("text/plain")).slice(0, LIST_TITLE_MAX));
  }

  return <>
    <form className="ask-form" onSubmit={(event) => void submit(event)}>
      <label><span>{t(W.name)}</span><input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={LIST_TITLE_MAX} required placeholder={t(W.nameExample)} autoComplete="off" dir={title ? "auto" : undefined} /></label>
      <label><span>{t(W.steps)}</span><textarea value={steps} onChange={(event) => setSteps(event.target.value)} onPaste={nameFrom} maxLength={PASTE_MAX_LENGTH} rows={6} required placeholder={t(W.stepsExample)} dir={steps ? "auto" : undefined} /></label>
      <p className="ask-hint">{t(W.fromChat)}</p>
      <button type="submit" className="ask-main" aria-disabled={busy}>{t(busy ? W.working : W.make)}</button>
      <p className="ask-error" role="alert">{error && t(error)}</p>
    </form>
    {mine.length > 0 && <nav className="ask-mine" aria-label={t(W.mine)}>
      <h2>{t(W.mine)}</h2>
      <ul>{mine.map((item) => <li key={item.code}><Link href={`/p/${item.code}`} prefetch={false}><bdi>{item.title}</bdi></Link></li>)}</ul>
    </nav>}
  </>;
}
