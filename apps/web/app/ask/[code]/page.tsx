import type { Metadata } from "next";
import Link from "next/link";
import { AskView } from "../../../components/ask-view";
import { ASK_PATH, ASK_WORDS as W, askKind, isAskCode } from "../../../lib/ask.mjs";
import { SITE_URL } from "../../../lib/guides";
import { getTranslate } from "../../../lib/i18n-server";
import { readAsk } from "../../../lib/supabase/ask";

// One request. Whoever has the link can read it, so search engines are kept
// out, and the preview in a chat never shows who asks or what for: a name in
// a preview would let anyone make our page speak for somebody else.

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  const title = t("Someone needs one thing from you");
  const description = t("Answer with one tap. No account needed.");
  const image = { url: `${SITE_URL}${ASK_PATH}/card`, width: 1200, height: 630, alt: title };
  return {
    title: { absolute: `${title} · Zavqera` },
    description,
    robots: { index: false, follow: false },
    referrer: "no-referrer",
    openGraph: { title, description, type: "website", siteName: "ZAVQERA", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

export default async function AskedPage({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Promise<{ k?: string | string[] }> }) {
  const [{ code }, { k }] = await Promise.all([params, searchParams]);
  const [ask, t] = await Promise.all([isAskCode(code) ? readAsk(code) : null, getTranslate()]);
  return <div className="container ask-page">
    {ask && ask !== "unavailable"
      ? <AskView code={code} initial={ask} kind={askKind(k)} />
      : <section className="ask-card">
        <h1>{t(ask ? W.errorUnavailable : W.goneTitle)}</h1>
        {!ask && <p>{t(W.goneText)}</p>}
        <Link className="ask-main" href={ASK_PATH} prefetch={false}>{t(W.turnButton)}</Link>
      </section>}
  </div>;
}
