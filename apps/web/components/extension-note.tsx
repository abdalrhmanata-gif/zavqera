"use client";

import { useEffect, useState } from "react";
import { CHROME_STORE_URL, EDGE_SAVES_FILES, EXTENSION_KEYS, extensionStore, shouldAskForReview, shouldOfferExtension } from "../lib/extension.mjs";
import { LocalizedText } from "./localized-text";

function read(key: string) {
  try { return window.localStorage.getItem(key); } catch { return null; }
}
function write(key: string, value: string) {
  try { window.localStorage.setItem(key, value); } catch { /* private mode: the note may show again */ }
}

/**
 * A quiet note under a plan: on desktop Chrome or Edge it offers the free
 * extension, at the moment someone has just copied a plan by hand. Someone
 * who already uses the extension sees, once, a note that a review helps.
 * It decides in the browser, after load, so the page itself stays static.
 */
export function ExtensionNote() {
  const [mode, setMode] = useState<"offer" | "review" | null>(null);
  const [store, setStore] = useState(() => extensionStore(""));

  useEffect(() => {
    const installed = read(EXTENSION_KEYS.installed) === "1";
    const uses = Number(read(EXTENSION_KEYS.uses) || "0");
    setStore(extensionStore(navigator.userAgent));
    const nav = navigator as Navigator & { userAgentData?: { mobile?: boolean } };
    if (shouldAskForReview({ installed, uses, asked: read(EXTENSION_KEYS.reviewAsked) === "1" })) setMode("review");
    else if (shouldOfferExtension({ userAgent: navigator.userAgent, mobile: Boolean(nav.userAgentData?.mobile), installed, dismissed: read(EXTENSION_KEYS.dismissed) === "1" })) setMode("offer");
  }, []);

  if (!mode || !CHROME_STORE_URL) return null;

  if (mode === "review") return <aside className="extension-note" aria-live="polite">
    <p>{store.browser === "edge"
      ? <LocalizedText en="Finding the extension useful? A short review in the Microsoft Edge Add-ons store helps other people find it." />
      : <LocalizedText en="Finding the extension useful? A short review in the Chrome Web Store helps other people find it." />}</p>
    <div className="extension-note-actions">
      <a className="button button-quiet" href={store.reviewsUrl ?? undefined} target="_blank" rel="noopener" onClick={() => { write(EXTENSION_KEYS.reviewAsked, "1"); setMode(null); }}><LocalizedText en="Write a review" /></a>
      <button type="button" className="link-button" onClick={() => { write(EXTENSION_KEYS.reviewAsked, "1"); setMode(null); }}><LocalizedText en="Not now" /></button>
    </div>
  </aside>;

  return <aside className="extension-note" aria-live="polite">
    <p><strong><LocalizedText en="Next time, skip the copy and paste." /></strong> {store.browser === "edge" && !EDGE_SAVES_FILES
      ? <LocalizedText en="The free ZAVQERA extension adds a “Turn into checklist” button under every ChatGPT, Claude and Gemini answer." />
      : <LocalizedText en="The free ZAVQERA extension adds buttons under every ChatGPT, Claude and Gemini answer: turn it into a checklist, or save it as PDF, Word or Excel." />}</p>
    <div className="extension-note-actions">
      <a className="button" href={store.url ?? undefined} target="_blank" rel="noopener">{store.browser === "edge" ? <LocalizedText en="Add to Edge, free" /> : <LocalizedText en="Add to Chrome, free" />}</a>
      <button type="button" className="link-button" onClick={() => { write(EXTENSION_KEYS.dismissed, "1"); setMode(null); }}><LocalizedText en="Not now" /></button>
    </div>
  </aside>;
}
