import type { Metadata } from "next";
import { LinkToolPage, linkToolMetadata } from "../../components/link-tool-page";
import { ASK_PATH } from "../../lib/ask.mjs";
import { getLanguage } from "../../lib/i18n-server";

// One request, one link, one answer. Here in the reader's language.

export async function generateMetadata(): Promise<Metadata> {
  return linkToolMetadata("ask", await getLanguage(), ASK_PATH);
}

export default async function AskPage() {
  return <LinkToolPage tool="ask" lang={await getLanguage()} address={ASK_PATH} />;
}
