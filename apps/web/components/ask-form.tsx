"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ASKER_MAX, ASK_ERRORS, ASK_PATH, ASK_WORDS as W, PROOF_MAX, WHAT_MAX } from "../lib/ask.mjs";
import { callAsk, saveAsk, savedAsks } from "./ask-client";
import type { SavedAsk } from "./ask-client";
import { useTranslate } from "./localized-text";
import { countMoment } from "./page-metrics";

/** Name, request, day and proof in; a link to send out. */
export function AskForm() {
  const t = useTranslate();
  const [asker, setAsker] = useState("");
  const [what, setWhat] = useState("");
  const [due, setDue] = useState("");
  const [proof, setProof] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [mine, setMine] = useState<SavedAsk[]>([]);
  useEffect(() => { setMine(savedAsks()); }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    // Somebody who has just answered a request arrives with ?from=turn, and
    // somebody who pressed the small line under the buttons in an email with
    // ?from=email.
    const via = { turn: "turn", email: "gmail" }[new URLSearchParams(window.location.search).get("from") ?? ""] ?? "web";
    const made = await callAsk<{ code: string; secret: string }>({ action: "make", asker, what, due, proof, via });
    if (made.error || !made.code || !made.secret) {
      setError(ASK_ERRORS[made.error ?? ""] ?? W.errorUnavailable);
      setBusy(false);
      return;
    }
    saveAsk({ code: made.code, secret: made.secret, what });
    countMoment(`${ASK_PATH}/made`);
    window.location.assign(`${ASK_PATH}/${made.code}`);
  }

  return <>
    <form className="ask-form" onSubmit={submit}>
      <label><span>{t(W.what)}</span><textarea value={what} onChange={(event) => setWhat(event.target.value)} maxLength={WHAT_MAX} rows={2} required placeholder={t(W.whatExample)} /></label>
      <label><span>{t(W.asker)}</span><input value={asker} onChange={(event) => setAsker(event.target.value)} maxLength={ASKER_MAX} required autoComplete="given-name" /></label>
      <div className="ask-pair">
        <label><span>{t(W.due)}</span><input type="date" value={due} onChange={(event) => setDue(event.target.value)} /></label>
        <label><span>{t(W.proof)}</span><input value={proof} onChange={(event) => setProof(event.target.value)} maxLength={PROOF_MAX} placeholder={t(W.proofExample)} autoComplete="off" /></label>
      </div>
      <button type="submit" className="ask-main" aria-disabled={busy}>{t(busy ? W.working : W.make)}</button>
      <p className="ask-error" role="alert">{error && t(error)}</p>
    </form>
    {mine.length > 0 && <nav className="ask-mine" aria-label={t(W.yours)}>
      <h2>{t(W.yours)}</h2>
      <ul>{mine.map((item) => <li key={item.code}><Link href={`${ASK_PATH}/${item.code}`} prefetch={false}><bdi>{item.what}</bdi></Link></li>)}</ul>
    </nav>}
  </>;
}
