import type { Metadata } from "next";
import { SharedListHomePage, sharedHomeMetadata } from "../../components/shared-list-home-page";
import { SHARED_PATH } from "../../lib/shared-list.mjs";
import { readListLanguage } from "../../lib/supabase/shared-list";

export async function generateMetadata(): Promise<Metadata> {
  return sharedHomeMetadata(await readListLanguage(), SHARED_PATH);
}

export default async function Page() {
  return <SharedListHomePage lang={await readListLanguage()} path={SHARED_PATH} />;
}
