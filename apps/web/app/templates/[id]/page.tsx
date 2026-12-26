import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LocalizedText } from "../../../components/localized-text";
import { ShareTemplateButton } from "../../../components/share-template-button";
import { getLanguage, getTranslate } from "../../../lib/i18n-server";
import { guidePath, isGuideLanguage } from "../../../lib/guides";
import { missionTemplateById } from "../../../lib/mission-templates";
import { PendingSubmitButton } from "../../../components/pending-submit-button";
import { savePlan } from "../../app/start/actions";
import { sharePicture } from "../../../lib/share-cards";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const template = missionTemplateById((await params).id);
  if (!template) return { title: "Zavqera" };
  return {
    title: `${template.title} · Zavqera`,
    // The template's own sentence alone is too short for a search result.
    description: `${template.description} Free template: ${template.actions.length} steps, each with an owner, a date and proof.`,
    openGraph: {
      title: template.shareTitle ?? template.title,
      description: template.shareDescription ?? template.description,
      type: "website",
      images: sharePicture(`/templates/${template.id}`),
    },
    alternates: { canonical: `/templates/${template.id}` },
    twitter: {
      card: "summary_large_image",
      title: template.shareTitle ?? template.title,
      description: template.shareDescription ?? template.description,
    },
  };
}

function templateHref(template: ReturnType<typeof missionTemplateById>, t: (en: string) => string) {
  if (!template) return "/templates";
  const params = new URLSearchParams({
    name: t(template.title),
    intent: t(template.intent),
    criteria: template.criteria.map((criterion) => t(criterion)).join("\n"),
    actions: template.actions.map((action) => t(action)).join("\n"),
  });
  return `/app/missions/new?${params.toString()}`;
}

export default async function MissionTemplatePage({ params }: { params: Promise<{ id: string }> }) {
  const t = await getTranslate();
  const template = missionTemplateById((await params).id);
  if (!template) notFound();
  const language = await getLanguage();
  // The country-specific versions of this template, with official sources.
  const guideLanguage = isGuideLanguage(language) ? language : "en";
  const settleGuides = template.id === "settle-new-country"
    ? [
      { href: guidePath(guideLanguage, "moving-to-germany-checklist"), label: "Moving to Germany? Read the step-by-step guide with official sources" },
      { href: guidePath(guideLanguage, "moving-to-the-uk-checklist"), label: "Moving to the UK? Read the step-by-step guide with official sources" },
    ]
    : [];

  return (
    <div className="container templates-page">
      <p className="eyebrow"><Link href="/templates"><LocalizedText en="Checklist templates" /></Link></p>

      <section className="hero template-hero-panel">
        <div>
          <h1>{t(template.title)}</h1>
          <p>{t(template.description)}</p>
          {settleGuides.map((guide) => <p key={guide.href}><Link className="landing-template-link" href={guide.href}><LocalizedText en={guide.label} /> <span aria-hidden="true">→</span></Link></p>)}
        </div>
        <div className="template-hero-actions">
          <form action={savePlan} className="template-use-form">
            <input type="hidden" name="template" value={template.id} />
            <input type="hidden" name="lang" value={language} />
            <PendingSubmitButton label="Use this template" pendingLabel="Saving…" />
            <Link className="button button-quiet" href={templateHref(template, t)} prefetch={false}><LocalizedText en="Edit before saving" /></Link>
          </form>
          <ShareTemplateButton title={t(template.shareTitle ?? template.title)} />
        </div>
      </section>

      <section className="grid" aria-label={t("Checklist templates")}>
        <article className="card">
          <h2><LocalizedText en="The goal" /></h2>
          <p>{t(template.intent)}</p>
        </article>
        <article className="card">
          <h2><LocalizedText en="What good looks like" /></h2>
          <ul className="template-criteria">{template.criteria.map((criterion) => <li key={criterion}>{t(criterion)}</li>)}</ul>
        </article>
        <article className="card">
          <h2><LocalizedText en="The steps" /></h2>
          <ol className="list">{template.actions.map((action) => <li key={action}>{t(action)}</li>)}</ol>
        </article>
      </section>

      <section className="landing-final-cta">
        <div>
          <h2><LocalizedText en="Start with a useful first plan." /></h2>
          <p><LocalizedText en="One press saves it as your own checklist, with a free account. Change any step, add your own, or delete it." /></p>
        </div>
        <div className="landing-final-actions">
          <form action={savePlan} className="template-use-form">
            <input type="hidden" name="template" value={template.id} />
            <input type="hidden" name="lang" value={language} />
            <PendingSubmitButton label="Use this template" pendingLabel="Saving…" />
            <Link className="button button-quiet" href={templateHref(template, t)} prefetch={false}><LocalizedText en="Edit before saving" /></Link>
          </form>
          <ShareTemplateButton title={t(template.shareTitle ?? template.title)} />
        </div>
      </section>
    </div>
  );
}
