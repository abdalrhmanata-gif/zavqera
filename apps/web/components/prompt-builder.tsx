"use client";

import { useMemo, useState } from "react";
import { assistantUrl, buildPrompt, type Prompt } from "../lib/prompts.mjs";

type Chrome = { fillTitle: string; fillHint: string; promptTitle: string; copy: string; copied: string; openChatGPT: string; openClaude: string; openNote: string };

/**
 * The prompt, filled in as the visitor types. Everything stays in the page:
 * copying uses the clipboard, and the two links open a new chat with the
 * prompt written in. Nothing is sent to ZAVQERA.
 */
export function PromptBuilder({ prompt, chrome }: { prompt: Prompt; chrome: Chrome }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const text = useMemo(() => buildPrompt(prompt, values), [prompt, values]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.getElementById(`prompt-${prompt.slug}`) as HTMLTextAreaElement | null;
      area?.select();
      document.execCommand("copy");
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return <div className="prompt-builder">
    <section className="prompt-step">
      <h2>{chrome.fillTitle}</h2>
      <div className="prompt-fields">
        {prompt.fields.map((field) => (
          <label className="prompt-field" key={field.key}>
            <span>{field.label}</span>
            <input
              type="text"
              value={values[field.key] ?? ""}
              placeholder={field.example}
              maxLength={120}
              dir="auto"
              onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))}
            />
          </label>
        ))}
      </div>
      <p className="prompt-hint">{chrome.fillHint}</p>
    </section>

    <section className="prompt-step">
      <h2 id={`prompt-title-${prompt.slug}`}>{chrome.promptTitle}</h2>
      <textarea id={`prompt-${prompt.slug}`} className="prompt-text" aria-labelledby={`prompt-title-${prompt.slug}`} readOnly value={text} rows={12} dir="auto" />
      <div className="prompt-actions">
        <button type="button" className="button" onClick={copy}>{copied ? `✓ ${chrome.copied}` : chrome.copy}</button>
        <a className="button button-quiet" href={assistantUrl("chatgpt", text)} target="_blank" rel="noopener noreferrer">{chrome.openChatGPT} <span aria-hidden="true">↗</span></a>
        <a className="button button-quiet" href={assistantUrl("claude", text)} target="_blank" rel="noopener noreferrer">{chrome.openClaude} <span aria-hidden="true">↗</span></a>
      </div>
      <p className="prompt-hint">{chrome.openNote}</p>
    </section>
  </div>;
}
