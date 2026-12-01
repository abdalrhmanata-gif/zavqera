"use client";

import Link from "next/link";
import { useState } from "react";
import { LocalizedText, useTranslate } from "./localized-text";
import { PhotoProofPicker } from "./photo-proof-picker";
import { PROOF_NOTE_MAX } from "../lib/step-proof.mjs";

/** "Mark done" for the step behind an email link, with optional proof. */
export function DoneStepForm({ token }: { token: string }) {
  const t = useTranslate();
  const [note, setNote] = useState("");
  const [link, setLink] = useState("");
  const [photoPath, setPhotoPath] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/done/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ evidenceNote: note, evidenceUrl: link, photoPath }),
      });
      const payload = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) {
        setError(payload.error ? t(payload.error) : t("The step could not be marked done. Try again."));
        return;
      }
      setDone(true);
    } catch {
      setError(t("The action could not be saved. Check your connection and try again."));
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return <div className="done-finished" role="status">
      <p className="done-finished-mark"><span aria-hidden="true">✓ </span><LocalizedText en="Done. Your team can see it now." /></p>
      <Link className="button button-quiet" href="/app"><LocalizedText en="Open ZAVQERA" /></Link>
      {/* Often the person finishing is a guest who has never used ZAVQERA. */}
      <Link className="action-hint" href="/?utm_source=done_link&utm_medium=finished"><LocalizedText en="What is ZAVQERA?" /></Link>
    </div>;
  }

  const working = busy || photoBusy;
  return <form className="proof-form done-form" onSubmit={submit}>
    <label className="proof-label" htmlFor="done-note"><LocalizedText en="How do you know it is done? (optional)" /></label>
    <input id="done-note" value={note} maxLength={PROOF_NOTE_MAX} disabled={busy} placeholder={t("For example: Paid, confirmation 4471")} onChange={(event) => setNote(event.target.value)} />
    <label className="visually-hidden" htmlFor="done-link">{t("Link (optional)")}</label>
    <input id="done-link" type="text" inputMode="url" autoComplete="off" value={link} disabled={busy} placeholder={t("Link to a receipt, page or file (optional)")} onChange={(event) => setLink(event.target.value)} />
    <PhotoProofPicker uploadUrl={`/api/done/${token}/photo`} disabled={busy} onChange={(path, uploading) => { setPhotoPath(path); setPhotoBusy(uploading); }} />
    <button className="button done-submit" type="submit" disabled={working}>
      <span aria-hidden="true">✓ </span>{busy ? t("Saving…") : t("Mark done")}
    </button>
    {error && <p className="field-error" role="alert">{error}</p>}
  </form>;
}
