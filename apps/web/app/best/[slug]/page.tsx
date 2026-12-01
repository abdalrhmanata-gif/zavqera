import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BestListArticle, bestListMetadata } from "../../../components/best-list";
import { bestListBySlug, bestLists } from "../../../lib/best-lists.mjs";

export const dynamicParams = false;

export function generateStaticParams() {
  return bestLists.filter((list) => list.lang === "en").map((list) => ({ slug: list.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return bestListMetadata((await params).slug, "en");
}

export default async function BestListPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!bestListBySlug(slug, "en")) notFound();
  return <BestListArticle slug={slug} lang="en" />;
}
