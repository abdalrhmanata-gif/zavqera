"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LocalizedText, useTranslate } from "./localized-text";

/**
 * Give an open step to someone outside the team (a cleaner, a contractor):
 * they get an email with "Mark it done" and finish the step with a note,
 * link or photo, without an account. If the email cannot be sent, the link
 * is shown so it can go another way.
 */
export function GuestStepControl({ missionId, actionId, guest, editable }: {
  missionId: string;
  actionId: string;
  guest: { email: string; name: string | null; done: boolean } | null;
  editable: boolean;
}) {
  const t = useTranslate();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [link, setLink] = useState("");
  const [refreshing, startRefresh] = useTransition();
  const working = busy || refreshing;
  const endpoint = `/api/missions/${missionId}/actions/${actionId}/guest`;

  if (guest) {
    return <span className="step-guest">
      <span className="step-guest-chip">{guest.done ? "✓ " : "✉ "}{guest.name ? `${guest.name} · ` : ""}{guest.email}</span>
      {editable && !guest.done && <button className="button button-small button-quiet" type="button" disabled={working} onClick={() => void takeBack()}><LocalizedText en="Take back" /></button>}
      {link && <span className="step-guest-link"><small>{t("The email could not be sent. Send this link yourself:")}</small><input readOnly value={link} onFocus={(event) => event.currentTarget.select()} /></span>}
      {message && <span className="field-error" role="alert">{message}</span>}
    </span>;
  }
  if (!editable) return null;

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(endpoint, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, name }) });
      const data = await response.json().catch(() => ({})) as { sent?: boolean; link?: string; error?: string };
      if (!response.ok) { setMessage(data.error ? t(data.error) : t("The step could not be sent. Try again.")); return; }
      if (!data.sent && data.link) setLink(data.link);
      setOpen(false);
      startRefresh(() => { router.refresh(); });
    } catch {
      setMessage(t("The step could not be sent. Try again."));
    } finally {
      setBusy(false);
    }
  }

  async function takeBack() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(endpoint, { method: "DELETE" });
      if (!response.ok) { setMessage(t("The step could not be changed. Try again.")); return; }
      setLink("");
      startRefresh(() => { router.refresh(); });
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return <button className="button button-small button-quiet step-guest-open no-print" type="button" onClick={() => setOpen(true)}>
      <span aria-hidden="true">✉ </span><LocalizedText en="Send to someone outside the team" />
    </button>;
  }
  return <form className="step-guest-form no-print" onSubmit={send}>
    <small className="action-hint"><LocalizedText en="They get an email with a Mark it done button and can add a photo. No account needed." /></small>
    <input type="email" required autoComplete="off" inputMode="email" value={email} disabled={working} placeholder={t("Their email")} aria-label={t("Their email")} onChange={(event) => setEmail(event.target.value)} />
    <input type="text" maxLength={80} value={name} disabled={working} placeholder={t("Their name (optional)")} aria-label={t("Their name (optional)")} onChange={(event) => setName(event.target.value)} />
    <span className="step-guest-actions">
      <button className="button button-small" type="submit" disabled={working}>{working ? t("Sending…") : t("Send the step")}</button>
      <button className="button button-small button-quiet" type="button" disabled={working} onClick={() => setOpen(false)}><LocalizedText en="Cancel" /></button>
    </span>
    {message && <span className="field-error" role="alert">{message}</span>}
  </form>;
}
