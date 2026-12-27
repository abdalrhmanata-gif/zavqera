"use client";

import { useEffect, useState } from "react";
import { fill } from "../lib/i18n-core";
import { SITE_URL, isTrialHost } from "../lib/shared-list.mjs";
import type { ListWords } from "../lib/shared-list-words/index.mjs";

type SendProps = { words: ListWords; link: string; title?: string; first?: boolean; say?: string; qr?: { path: string; size: number } };

/** Every way to hand somebody the link: the phone's own menu, copy, WhatsApp, email, and a code to point a camera at. */
export function SharedListSend({ words: W, link: published, title, first = false, say, qr }: SendProps) {
  const [link, setLink] = useState(published);
  const [copied, setCopied] = useState<"yes" | "no" | null>(null);
  const [native, setNative] = useState(false);
  const [code, setCode] = useState(false);
  const message = `${title === undefined ? W.messageAll : fill(say ?? W.message, { title })} ${link}`;
  useEffect(() => { setNative(typeof navigator.share === "function"); }, []);
  // On a trial copy of the site the link has to lead to that copy.
  useEffect(() => { setLink(isTrialHost(window.location.host) ? published.replace(SITE_URL, window.location.origin) : published); }, [published]);

  async function copy() {
    try { await navigator.clipboard.writeText(link); setCopied("yes"); } catch { setCopied("no"); }
  }
  async function send() {
    try { await navigator.share({ text: message }); }
    catch (problem) { if (!(problem instanceof DOMException && problem.name === "AbortError")) await copy(); }
  }
  return <div className="ask-send">
    {first && <p className="ask-ready">{W.ready}</p>}
    <div className="ask-ways">
      {native && <button type="button" className="ask-main" onClick={() => void send()}>{W.send}</button>}
      <button type="button" className={native ? "ask-second" : "ask-main"} onClick={() => void copy()}><span aria-live="polite">{copied === "yes" ? W.copied : W.copy}</span></button>
      <a className="ask-second" href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">{"WhatsApp"}</a>
      <a className="ask-second" href={`mailto:?subject=${encodeURIComponent(title ?? "")}&body=${encodeURIComponent(message)}`}>{W.email}</a>
      {qr && <button type="button" className="ask-second" aria-expanded={code} onClick={() => setCode(!code)}>{W.qr}</button>}
    </div>
    {copied === "no" && <p>{W.copyFailed} <bdi dir="ltr">{link}</bdi></p>}
    {qr && code && <figure className="sl-qr">
      <svg viewBox={`0 0 ${qr.size} ${qr.size}`} role="img" aria-label={W.qr} shapeRendering="crispEdges"><rect width={qr.size} height={qr.size} fill="#fff" /><path d={qr.path} fill="#000" /></svg>
      <figcaption>{W.qrText}</figcaption>
    </figure>}
  </div>;
}
