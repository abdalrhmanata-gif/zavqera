import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PromptArticle, promptMetadata } from "../../../components/prompt-article";
import { promptBySlug, prompts } from "../../../lib/prompts.mjs";

export const dynamicParams = false;

export function generateStaticParams() {
  return prompts.map((prompt) => ({ slug: prompt.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return promptMetadata((await params).slug, "en");
}

export default async function PromptPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!promptBySlug(slug, "en")) notFound();
  return <PromptArticle slug={slug} lang="en" />;
}
