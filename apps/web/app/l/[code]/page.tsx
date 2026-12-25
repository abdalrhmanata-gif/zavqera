import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { cache } from "react";
import { encode } from "uqr";
import { CountView } from "../../../components/page-metrics";
import { SharedListLanguage } from "../../../components/shared-list-language";
import { SharedListView } from "../../../components/shared-list-view";
import { TEST_SOURCE } from "../../../lib/live-list.mjs";
import { sharePicture } from "../../../lib/share-cards";
import { SHARED_PATH, isSharedCode, isTrialHost, sharedLink } from "../../../lib/shared-list.mjs";
import { LIST_WORDS_BY_LANG, listDirection } from "../../../lib/shared-list-words/index.mjs";
import { readListLanguage, readSharedList } from "../../../lib/supabase/shared-list";

// zavqera.com/l/<code>: a list that stays. Whoever has the link adds, ticks
// and changes items. The code is what keeps it private, so the page is kept
// out of search engines and never named to another site.

export const dynamic = "force-dynamic";
export const viewport: Viewport = { themeColor: "#0b8f86", width: "device-width", initialScale: 1 };

const listFor = cache(async (code: string) => (isSharedCode(code) ? readSharedList(code) : null));

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  const list = await listFor(code);
  const known = list && list !== "unavailable" ? list : null;
  const W = LIST_WORDS_BY_LANG[await readListLanguage(known?.lang)];
  const hidden = { robots: { index: false, follow: false }, referrer: "no-referrer" as const };
  if (!known) return { title: { absolute: "Zavqera" }, ...hidden };
  // The card in a chat names the list, and never what is on it.
  const card = { title: known.title, description: `${W.lead} ${W.small}` };
  return {
    title: { absolute: known.title },
    description: card.description,
    ...hidden,
    manifest: `/l/${code}/app.webmanifest`,
    icons: { apple: "/brand/list-icon-180.png" },
    appleWebApp: { capable: true, title: known.title, statusBarStyle: "default" },
    openGraph: { ...card, images: sharePicture(SHARED_PATH), type: "website", siteName: "ZAVQERA" },
    twitter: { card: "summary_large_image", ...card, images: sharePicture(SHARED_PATH) },
  };
}

/** The link as a code for a camera, drawn as one path. */
function qrOf(code: string, host: string | null) {
  const { data, size } = encode(sharedLink(code, host && isTrialHost(host) ? `https://${host}` : undefined), { ecc: "M", border: 3 });
  const path = data.flatMap((row, y) => row.flatMap((dark, x) => (dark ? [`M${x} ${y}h1v1h-1z`] : []))).join("");
  return { path, size };
}

export default async function SharedListPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const list = await listFor(code);
  const known = list && list !== "unavailable" ? list : null;
  const lang = await readListLanguage(known?.lang);
  const words = LIST_WORDS_BY_LANG[lang];
  return <div className="container ask-page list-page" lang={lang} dir={listDirection(lang)}>
    {known && known.source !== TEST_SOURCE && <CountView path={`${SHARED_PATH}/opened`} source={known.source} />}
    <SharedListView code={code} initial={known} gone={!list} words={words} lang={lang} qr={qrOf(code, (await headers()).get("host"))} />
    <footer className="sl-foot">
      <Link href="/" prefetch={false} translate="no">{"ZAVQERA"}</Link>
      <SharedListLanguage lang={lang} label={words.language} />
      <Link href="/privacy#shared-lists" prefetch={false}>{words.privacy}</Link>
    </footer>
  </div>;
}
