"use client";

import { useEffect, useState } from "react";
import { SHARE_TARGETS, shareTargetUrl, sharedUrl } from "../lib/share-links.mjs";
import { LocalizedText, useTranslate } from "./localized-text";

const LABELS: Record<string, string> = { whatsapp: "WhatsApp", linkedin: "LinkedIn", x: "X", email: "Email" };

/**
 * One row of ways to pass a plan on: the device's own share sheet where
 * there is one, WhatsApp, LinkedIn, X, email and a copied link. Every link
 * carries from=share, so whoever opens it is welcomed as a guest and the
 * visit is counted. Nothing is posted anywhere by ZAVQERA.
 */
export function ShareRow({ title, text }: { title: string; text: string }) {
  const t = useTranslate();
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [native, setNative] = useState(false);

  useEffect(() => {
    setUrl(sharedUrl(window.location.href));
    setNative(typeof navigator.share === "function");
  }, []);

  const message = `${title} — ${t(text)}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // The links below still work without the clipboard.
    }
  }

  async function shareNative() {
    try {
      await navigator.share({ title, text: message, url });
    } catch {
      // Cancelled by the person: nothing to do.
    }
  }

  if (!url) return null;
  return <div className="share-row" role="group" aria-label={t("Share this plan")}>
    <span className="share-row-label"><LocalizedText en="Share this plan" /></span>
    {native && <button type="button" className="share-chip" onClick={shareNative}><LocalizedText en="Share…" /></button>}
    {SHARE_TARGETS.map((target) => (
      <a key={target} className={`share-chip share-chip-${target}`} href={shareTargetUrl(target, url, message)} target={target === "email" ? undefined : "_blank"} rel="noopener noreferrer">{LABELS[target] === "Email" ? t("Email") : LABELS[target]}</a>
    ))}
    <button type="button" className="share-chip" onClick={copy}>{copied ? <LocalizedText en="Copied" /> : <LocalizedText en="Copy link" />}</button>
  </div>;
}
