"use client";

import { useEffect, useState } from "react";
import { LocalizedFill, LocalizedText, useTranslate } from "./localized-text";
import { isPhone } from "../lib/share-links.mjs";

/**
 * "Send proof to client": one secret link to a page that shows the client
 * each step, when it was done and its proof (notes, links, photos), and
 * nothing about who on the team did it. The link stays the same while it is
 * live, counts how often it is opened and can be stopped at once.
 */
export function ProofReportButton({ missionId, missionName, live }: {
  missionId: string;
  missionName: string;
  live: { url: string; views: number } | null;
}) {
  const t = useTranslate();
  const [report, setReport] = useState(live);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [phone, setPhone] = useState(false);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    const reported = (navigator as Navigator & { userAgentData?: { mobile?: boolean } }).userAgentData?.mobile;
    setPhone(isPhone(navigator.userAgent, reported) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));
    setCanShare(typeof navigator.share === "function");
  }, []);

  async function make() {
    setError("");
    if (report) { setOpen(true); return; }
    setBusy(true);
    try {
      const response = await fetch(`/api/missions/${missionId}/proof-report`, { method: "POST" });
      const data = await response.json().catch(() => ({})) as { url?: string; views?: number; error?: string };
      if (!response.ok || !data.url) { setError(data.error ? t(data.error) : t("The proof link could not be made. Try again.")); return; }
      setReport({ url: data.url, views: data.views ?? 0 });
      setOpen(true);
    } catch {
      setError(t("The proof link could not be made. Try again."));
    } finally {
      setBusy(false);
    }
  }

  async function stop() {
    setError("");
    const response = await fetch(`/api/missions/${missionId}/proof-report`, { method: "DELETE" }).catch(() => null);
    if (!response?.ok) { setError(t("The proof link could not be stopped. Try again.")); return; }
    setReport(null);
    setOpen(false);
  }

  const message = report ? `${missionName ? `${missionName}: ` : ""}${t("proof of the work, step by step")}\n${report.url}` : "";

  async function copy() {
    if (!report) return;
    try {
      await navigator.clipboard.writeText(report.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError(t("Copy the link from the box."));
    }
  }

  return <span className="share-mission proof-report no-print">
    <button className="button button-quiet" type="button" disabled={busy} onClick={() => { if (open) setOpen(false); else void make(); }}>
      <span aria-hidden="true">📋 </span><LocalizedText en="Send proof to client" />
    </button>
    {open && report && <span className="share-panel" role="group" aria-label={t("Send proof to client")}>
      <small className="proof-report-intro"><LocalizedText en="Your client sees each step, when it was done and its proof, including photos. Team names stay private." /></small>
      <input className="share-panel-url" readOnly value={report.url} aria-label="URL" onFocus={(event) => event.currentTarget.select()} />
      <button className="button button-small" type="button" onClick={copy}>{copied ? <LocalizedText en="Copied" /> : <LocalizedText en="Copy link" />}</button>
      {phone && canShare && <button className="button button-small" type="button" onClick={() => { void navigator.share({ title: missionName, text: message, url: report.url }).catch(() => undefined); }}><LocalizedText en="Share…" /></button>}
      <a className="button button-small button-quiet" href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">{"WhatsApp"}</a>
      <a className="button button-small button-quiet" href={`mailto:?subject=${encodeURIComponent(missionName || "ZAVQERA")}&body=${encodeURIComponent(message)}`}><LocalizedText en="Email" /></a>
      <a className="button button-small button-quiet" href={report.url} target="_blank" rel="noopener noreferrer"><LocalizedText en="See what your client sees" /></a>
      <small className="share-mission-status"><LocalizedFill en="Opened {views} times." values={{ views: report.views }} /></small>
      <button className="button button-small button-quiet" type="button" onClick={stop}><LocalizedText en="Stop this link" /></button>
    </span>}
    {error && <small className="field-error" role="alert">{error}</small>}
  </span>;
}
