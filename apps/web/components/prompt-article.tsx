import type { Metadata } from "next";
import Link from "next/link";
import { GoalStarter } from "./goal-starter";
import { PromptBuilder } from "./prompt-builder";
import { previewPastedPlan } from "../app/app/start/actions";
import { SITE_URL } from "../lib/guides";
import { checklistBySlug, checklistPath } from "../lib/checklists.mjs";
import { PROMPTS_UPDATED, PROMPT_LANGUAGES, exampleAnswer, promptBySlug, promptChrome, promptPath, promptsIn } from "../lib/prompts.mjs";
import { sharePicture } from "../lib/share-cards";

// The prompt pages in every language: /prompts and /<lang>/prompts. Each
// page is written whole in its own language (like the checklists), so its
// text comes from lib/prompts*.mjs rather than the interface dictionary.

function alternates(slug?: string) {
  const languages: Record<string, string> = {};
  for (const lang of PROMPT_LANGUAGES) if (!slug || promptBySlug(slug, lang)) languages[lang] = promptPath(slug, lang);
  return languages;
}

export function promptMetadata(slug: string, lang: string): Metadata {
  const prompt = promptBySlug(slug, lang);
  if (!prompt) return {};
  const url = `${SITE_URL}${promptPath(prompt.slug, lang)}`;
  return {
    title: { absolute: prompt.metaTitle },
    description: prompt.description,
    alternates: { canonical: promptPath(prompt.slug, lang), languages: alternates(prompt.slug) },
    openGraph: { title: prompt.metaTitle, description: prompt.description, url, type: "article", locale: lang === "ar" ? "ar" : "en", images: sharePicture(promptPath(slug, lang)) },
  };
}

export function promptsIndexMetadata(lang: string): Metadata {
  const chrome = promptChrome(lang);
  return {
    title: { absolute: chrome.hubMetaTitle },
    description: chrome.hubDescription,
    alternates: { canonical: promptPath(undefined, lang), languages: alternates() },
    openGraph: { title: chrome.hubMetaTitle, description: chrome.hubDescription, type: "website", images: sharePicture(promptPath(undefined, lang)) },
  };
}

const LANGUAGE_NAMES: Record<string, string> = { en: "English", ar: "العربية" };

/** Links to the same page in its other languages, each named in its own language. */
function OtherLanguages({ slug, lang }: { slug?: string; lang: string }) {
  const others = Object.entries(alternates(slug)).filter(([code]) => code !== lang);
  if (others.length === 0) return null;
  return <p className="prompt-languages">{others.map(([code, path]) => <Link key={code} href={path} hrefLang={code} lang={code}>{LANGUAGE_NAMES[code] ?? code}</Link>)}</p>;
}

export function PromptsIndex({ lang }: { lang: string }) {
  const chrome = promptChrome(lang);
  return <div className="guide-page prompt-page" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
    <header className="guide-header guide-index-header">
      <OtherLanguages lang={lang} />
      <h1 className="guide-title">{chrome.hubTitle}</h1>
      <p className="guide-lead">{chrome.hubLead}</p>
    </header>
    <div className="guide-cards">
      {promptsIn(lang).map((prompt) => <Link className="guide-card" key={prompt.slug} href={promptPath(prompt.slug, lang)}><strong>{prompt.title}</strong><span>{prompt.description}</span></Link>)}
    </div>
    <p className="prompt-related"><Link href="/extension">{chrome.extension} <span aria-hidden="true">{lang === "ar" ? "←" : "→"}</span></Link></p>
  </div>;
}

export function PromptArticle({ slug, lang }: { slug: string; lang: string }) {
  const prompt = promptBySlug(slug, lang)!;
  const chrome = promptChrome(lang);
  const arrow = lang === "ar" ? "←" : "→";
  const checklist = prompt.checklist ? checklistBySlug(prompt.checklist) : null;
  const others = promptsIn(lang).filter((item) => item.slug !== prompt.slug).slice(0, 6);
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: chrome.crumb, item: `${SITE_URL}${promptPath(undefined, lang)}` },
      { "@type": "ListItem", position: 2, name: prompt.title, item: `${SITE_URL}${promptPath(prompt.slug, lang)}` },
    ],
  };

  return <div className="guide-page prompt-page" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <header className="guide-header">
      <nav className="guide-crumbs" aria-label={chrome.crumb}><Link href={promptPath(undefined, lang)}>{chrome.crumb}</Link></nav>
      <OtherLanguages slug={prompt.slug} lang={lang} />
      <h1 className="guide-title">{prompt.title}</h1>
      <p className="guide-lead">{prompt.intro}</p>
      <p className="guide-meta">{chrome.updated} <time dateTime={PROMPTS_UPDATED}>{chrome.updatedOn}</time></p>
    </header>

    <PromptBuilder prompt={prompt} chrome={{ fillTitle: chrome.fillTitle, fillHint: chrome.fillHint, promptTitle: chrome.promptTitle, copy: chrome.copy, copied: chrome.copied, openChatGPT: chrome.openChatGPT, openClaude: chrome.openClaude, openNote: chrome.openNote }} />

    <section className="prompt-step prompt-paste">
      <h2>{chrome.pasteTitle}</h2>
      <p className="prompt-hint">{chrome.pasteLead}</p>
      <GoalStarter mode="preview" inputId={`paste-${prompt.slug}`} initialTab="paste" />
    </section>

    <section className="prompt-example" aria-labelledby="example">
      <h2 id="example">{chrome.exampleTitle}</h2>
      <p className="prompt-hint">{chrome.exampleLead}</p>
      <div className="prompt-example-answer">
        <p>{prompt.example.lead}</p>
        <ol>{prompt.example.steps.map((step) => <li key={step}>{step}</li>)}</ol>
        <p>{prompt.example.outro}</p>
      </div>
      <form action={previewPastedPlan}>
        <input type="hidden" name="lang" value={lang} />
        <input type="hidden" name="pasted" value={exampleAnswer(prompt, { heading: true })} />
        <button className="button" type="submit">{chrome.exampleButton} <span aria-hidden="true">{arrow}</span></button>
      </form>
    </section>

    <section className="prompt-why">
      <h2>{chrome.whyTitle}</h2>
      <ul>{chrome.why.map((line) => <li key={line}>{line}</li>)}</ul>
      <p className="guide-disclaimer">{chrome.disclaimer}</p>
    </section>

    {checklist && <p className="prompt-related"><strong>{chrome.relatedChecklist}:</strong> <Link href={checklistPath(checklist.slug)}>{checklist.title}</Link></p>}
    <p className="prompt-related"><Link href="/extension">{chrome.extension} <span aria-hidden="true">{arrow}</span></Link></p>

    <section className="guide-related" aria-labelledby="more">
      <h2 id="more">{chrome.morePrompts}</h2>
      <div className="guide-cards">
        {others.map((item) => <Link className="guide-card" key={item.slug} href={promptPath(item.slug, lang)}><strong>{item.title}</strong><span>{item.description}</span></Link>)}
      </div>
    </section>
  </div>;
}
