import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LinkToolPage, linkToolMetadata } from "../../../components/link-tool-page";
import { isSupportedLanguage } from "../../../lib/i18n-core";
import { LINK_TOOL_LANGUAGES } from "../../../lib/link-tools.mjs";

// /live-checklist with an address for each language.
export const dynamicParams = false;

export function generateStaticParams() {
  return LINK_TOOL_LANGUAGES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return isSupportedLanguage(lang) && LINK_TOOL_LANGUAGES.includes(lang) ? linkToolMetadata("list", lang) : {};
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSupportedLanguage(lang) || !LINK_TOOL_LANGUAGES.includes(lang)) notFound();
  return <LinkToolPage tool="list" lang={lang} />;
}
