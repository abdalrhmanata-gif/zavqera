import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BestListArticle, bestListMetadata } from "../../../../components/best-list";
import { bestListBySlug, bestLists } from "../../../../lib/best-lists.mjs";

// A "best apps" page written in another language, at /<lang>/best/<slug>.
export const dynamicParams = false;

export function generateStaticParams() {
  return bestLists.filter((list) => list.lang !== "en").map((list) => ({ lang: list.lang, slug: list.slug }));
}

type Params = Promise<{ lang: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, slug } = await params;
  return lang !== "en" && bestListBySlug(slug, lang) ? bestListMetadata(slug, lang) : {};
}

export default async function LocalizedBestListPage({ params }: { params: Params }) {
  const { lang, slug } = await params;
  if (lang === "en" || !bestListBySlug(slug, lang)) notFound();
  return <BestListArticle slug={slug} lang={lang} />;
}
