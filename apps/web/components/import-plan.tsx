"use client";

import { useEffect, useRef, useState } from "react";
import { previewPastedPlan } from "../app/app/start/actions";
import { PASTE_MAX_LENGTH } from "../lib/pasted-plan.mjs";
import { GoalStarter } from "./goal-starter";
import { LocalizedText, useLanguage } from "./localized-text";
import { EXTENSION_KEYS } from "../lib/extension.mjs";

/** "t=<base64url UTF-8>" from the fragment, or "" when there is none. */
function textFromHash(hash: string) {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const encoded = params.get("t");
  if (!encoded) return "";
  try {
    const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(base64 + "===".slice((base64.length + 3) % 4)), (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes).slice(0, PASTE_MAX_LENGTH);
  } catch {
    return "";
  }
}

/**
 * Reads the answer the extension sent, removes it from the address bar (so
 * it is not kept in history or shared by accident), and posts it to the same
 * action as the paste box. With nothing to read, it shows the paste box.
 */
export function ImportPlan() {
  const language = useLanguage();
  const form = useRef<HTMLFormElement>(null);
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    const found = textFromHash(window.location.hash);
    // Arriving from the extension means it is installed: stop offering it,
    // and count uses for the one-time review note. Kept in this browser only.
    if (found && new URLSearchParams(window.location.search).get("utm_source") === "extension") {
      try {
        window.localStorage.setItem(EXTENSION_KEYS.installed, "1");
        window.localStorage.setItem(EXTENSION_KEYS.uses, String(Number(window.localStorage.getItem(EXTENSION_KEYS.uses) || "0") + 1));
      } catch { /* private mode */ }
    }
    if (window.location.hash) window.history.replaceState(null, "", window.location.pathname);
    setText(found);
  }, []);

  useEffect(() => {
    if (text) form.current?.requestSubmit();
  }, [text]);

  if (text === null) return null;
  if (!text) return <section className="try-hero">
    <h1><LocalizedText en="Paste a plan" /></h1>
    <GoalStarter mode="preview" initialTab="paste" />
  </section>;

  return <section className="try-hero">
    <p className="success-state" role="status"><LocalizedText en="Reading…" /></p>
    <form ref={form} action={previewPastedPlan}>
      <input type="hidden" name="lang" value={language} />
      <input type="hidden" name="pasted" value={text} />
      <noscript><button className="button" type="submit"><LocalizedText en="Turn it into steps" /></button></noscript>
    </form>
  </section>;
}
