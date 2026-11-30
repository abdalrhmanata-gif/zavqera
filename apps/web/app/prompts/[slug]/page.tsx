import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GoalStarter } from "../../../components/goal-starter";
import { PromptBuilder } from "../../../components/prompt-builder";
import { previewPastedPlan } from "../../app/start/actions";
import { SITE_URL } from "../../../lib/guides";
import { checklistBySlug, checklistPath } from "../../../lib/checklists.mjs";
import { PROMPTS_CHROME as chrome, PROMPTS_UPDATED, exampleAnswer, promptBySlug, promptPath, prompts } from "../../../lib/prompts.mjs";

export const dynamicParams = false;

export function generateStaticParams() {
  return prompts.map((prompt) => ({ slug: prompt.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const prompt = promptBySlug((await params).slug);
  if (!prompt) return {};
  const url = `${SITE_URL}${promptPath(prompt.slug)}`;
  return {
    title: { absolute: prompt.metaTitle },
    description: prompt.description,
    alternates: { canonical: promptPath(prompt.slug) },
    openGraph: { title: prompt.metaTitle, description: prompt.description, url, type: "article" },
  };
}

export default async function PromptPage({ params }: { params: Promise<{ slug: string }> }) {
  const prompt = promptBySlug((await params).slug);
  if (!prompt) notFound();
  const checklist = prompt.checklist ? checklistBySlug(prompt.checklist) : null;
  const others = prompts.filter((item) => item.slug !== prompt.slug).slice(0, 6);
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: chrome.crumb, item: `${SITE_URL}${promptPath()}` },
      { "@type": "ListItem", position: 2, name: prompt.title, item: `${SITE_URL}${promptPath(prompt.slug)}` },
    ],
  };

  return <div className="guide-page prompt-page" lang="en" dir="ltr">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <header className="guide-header">
      <nav className="guide-crumbs" aria-label={chrome.crumb}><Link href={promptPath()}>{chrome.crumb}</Link></nav>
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
        <input type="hidden" name="lang" value="en" />
        <input type="hidden" name="pasted" value={exampleAnswer(prompt, { heading: true })} />
        <button className="button" type="submit">{chrome.exampleButton} <span aria-hidden="true">→</span></button>
      </form>
    </section>

    <section className="prompt-why">
      <h2>{chrome.whyTitle}</h2>
      <ul>{chrome.why.map((line) => <li key={line}>{line}</li>)}</ul>
      <p className="guide-disclaimer">{chrome.disclaimer}</p>
    </section>

    {checklist && <p className="prompt-related"><strong>{chrome.relatedChecklist}:</strong> <Link href={checklistPath(checklist.slug)}>{checklist.title}</Link></p>}
    <p className="prompt-related"><Link href="/extension">{chrome.extension} <span aria-hidden="true">→</span></Link></p>

    <section className="guide-related" aria-labelledby="more">
      <h2 id="more">{chrome.morePrompts}</h2>
      <div className="guide-cards">
        {others.map((item) => <Link className="guide-card" key={item.slug} href={promptPath(item.slug)}><strong>{item.title}</strong><span>{item.description}</span></Link>)}
      </div>
    </section>
  </div>;
}
