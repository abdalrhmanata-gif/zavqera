import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SharedListHomePage, sharedHomeMetadata } from "../../../components/shared-list-home-page";
import { SHARED_LANGUAGES } from "../../../lib/shared-list.mjs";
import { isListLanguage } from "../../../lib/shared-list-words/index.mjs";

// The list's front page with an address for each language.
export const dynamicParams = false;

export function generateStaticParams() {
  return SHARED_LANGUAGES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return isListLanguage(lang) && SHARED_LANGUAGES.includes(lang) ? sharedHomeMetadata(lang) : {};
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isListLanguage(lang) || !SHARED_LANGUAGES.includes(lang)) notFound();
  return <SharedListHomePage lang={lang} />;
}
