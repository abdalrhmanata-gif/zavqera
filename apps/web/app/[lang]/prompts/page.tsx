import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PromptsIndex, promptsIndexMetadata } from "../../../components/prompt-article";
import { PROMPT_LANGUAGES } from "../../../lib/prompts.mjs";

// Prompts written in another language. English lives at /prompts.
export const dynamicParams = false;

const OTHER_LANGUAGES: readonly string[] = PROMPT_LANGUAGES.filter((lang) => lang !== "en");

export function generateStaticParams() {
  return OTHER_LANGUAGES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return OTHER_LANGUAGES.includes(lang) ? promptsIndexMetadata(lang) : {};
}

export default async function LocalizedPromptsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!OTHER_LANGUAGES.includes(lang)) notFound();
  return <PromptsIndex lang={lang} />;
}
