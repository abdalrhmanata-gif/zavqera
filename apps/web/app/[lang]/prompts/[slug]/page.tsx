import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PromptArticle, promptMetadata } from "../../../../components/prompt-article";
import { PROMPT_LANGUAGES, promptBySlug, promptsIn } from "../../../../lib/prompts.mjs";

// A prompt page written in another language, at /<lang>/prompts/<slug>.
export const dynamicParams = false;

export function generateStaticParams() {
  return PROMPT_LANGUAGES.filter((lang) => lang !== "en").flatMap((lang) => promptsIn(lang).map((prompt) => ({ lang, slug: prompt.slug })));
}

type Params = Promise<{ lang: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, slug } = await params;
  return lang !== "en" && promptBySlug(slug, lang) ? promptMetadata(slug, lang) : {};
}

export default async function LocalizedPromptPage({ params }: { params: Params }) {
  const { lang, slug } = await params;
  if (lang === "en" || !promptBySlug(slug, lang)) notFound();
  return <PromptArticle slug={slug} lang={lang} />;
}
