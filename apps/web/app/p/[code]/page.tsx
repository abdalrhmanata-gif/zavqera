import type { Metadata } from "next";
import { cache } from "react";
import { LiveListView } from "../../../components/live-list-view";
import { CountView } from "../../../components/page-metrics";
import { PendingSubmitButton } from "../../../components/pending-submit-button";
import { SITE_URL } from "../../../lib/guides";
import { getLanguage, getTranslate } from "../../../lib/i18n-server";
import { LIST_PATH, TEST_SOURCE, LIST_WORDS as W, isListCode } from "../../../lib/live-list.mjs";
import { encodePlan } from "../../../lib/pasted-plan-codec.mjs";
import { readLiveList } from "../../../lib/supabase/live-list";
import { savePlan } from "../../app/start/actions";

// zavqera.com/p/<code>: a list made here or in ChatGPT, Claude or another
// assistant with create_checklist_link. Everybody with the link ticks it and
// sees what is done. The code is what keeps it private, so the page is kept
// out of search engines and never named to another site.

export const dynamic = "force-dynamic";

const listFor = cache(async (code: string) => (isListCode(code) ? readLiveList(code) : null));

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const [t, lang, list] = await Promise.all([getTranslate(), getLanguage(), params.then(({ code }) => listFor(code))]);
  const hidden = { robots: { index: false, follow: false }, referrer: "no-referrer" as const };
  if (!list || list === "unavailable") return { title: { absolute: `${t(W.goneTitle)} · Zavqera` }, ...hidden };
  // The card in a chat shows the list's name and first steps, as /try does.
  const description = t(W.hint);
  const plan = encodePlan(list);
  const image = plan ? { url: `${SITE_URL}/api/og/plan?${new URLSearchParams({ plan, lang })}`, width: 1200, height: 630, alt: list.title } : null;
  return {
    title: { absolute: `${list.title} · Zavqera` },
    description,
    ...hidden,
    openGraph: { title: list.title, description, type: "website", siteName: "ZAVQERA", ...(image ? { images: [image] } : {}) },
    twitter: { card: "summary_large_image", title: list.title, description, ...(image ? { images: [image.url] } : {}) },
  };
}

export default async function LiveListPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const [list, t, lang] = await Promise.all([listFor(code), getTranslate(), getLanguage()]);
  if (!list || list === "unavailable") return <div className="container ask-page">
    <section className="ask-card">
      <h1>{t(list ? W.errorUnavailable : W.goneTitle)}</h1>
      {!list && <p>{t(W.goneText)}</p>}
      <a className="ask-main" href={LIST_PATH}>{t(W.loopNew)}</a>
    </section>
  </div>;
  const plan = encodePlan(list);
  return <div className="container ask-page">
    {list.source !== TEST_SOURCE && <CountView path={`${LIST_PATH}/opened`} source={list.source} />}
    <LiveListView code={code} initial={list}>
      {plan && <section className="live-save">
        <h2>{t(W.saveTitle)}</h2>
        <p>{t(W.saveText)}</p>
        <form action={savePlan}>
          <input type="hidden" name="plan" value={plan} />
          <input type="hidden" name="lang" value={lang} />
          <PendingSubmitButton className="ask-second" label={W.saveButton} pendingLabel="Saving…" />
        </form>
      </section>}
    </LiveListView>
  </div>;
}
