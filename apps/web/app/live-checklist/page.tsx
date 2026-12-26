import type { Metadata } from "next";
import { LinkToolPage, linkToolMetadata } from "../../components/link-tool-page";
import { getLanguage } from "../../lib/i18n-server";
import { LIST_PATH } from "../../lib/live-list.mjs";

// Make a list, send one link, everybody ticks. Here in the reader's language.

export async function generateMetadata(): Promise<Metadata> {
  return linkToolMetadata("list", await getLanguage(), LIST_PATH);
}

export default async function LiveChecklistPage() {
  return <LinkToolPage tool="list" lang={await getLanguage()} address={LIST_PATH} />;
}
