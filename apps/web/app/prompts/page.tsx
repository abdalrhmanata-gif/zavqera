import type { Metadata } from "next";
import Link from "next/link";
import { PROMPTS_CHROME as chrome, promptPath, prompts } from "../../lib/prompts.mjs";

export const metadata: Metadata = {
  title: { absolute: chrome.hubMetaTitle },
  description: chrome.hubDescription,
  alternates: { canonical: promptPath() },
  openGraph: { title: chrome.hubMetaTitle, description: chrome.hubDescription, type: "website" },
};

export default function PromptsPage() {
  return <div className="guide-page prompt-page" lang="en" dir="ltr">
    <header className="guide-header guide-index-header">
      <h1 className="guide-title">{chrome.hubTitle}</h1>
      <p className="guide-lead">{chrome.hubLead}</p>
    </header>
    <div className="guide-cards">
      {prompts.map((prompt) => <Link className="guide-card" key={prompt.slug} href={promptPath(prompt.slug)}><strong>{prompt.title}</strong><span>{prompt.description}</span></Link>)}
    </div>
    <p className="prompt-related"><Link href="/extension">{chrome.extension} <span aria-hidden="true">→</span></Link></p>
  </div>;
}
