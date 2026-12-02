import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DataReportArticle, dataReportMetadata } from "../../../../components/data-report";
import { dataReportBy, dataReports } from "../../../../lib/data-reports.mjs";

// A data report written in another language, at /<lang>/data/<slug>.
export const dynamicParams = false;

export function generateStaticParams() {
  return dataReports.filter((report) => report.lang !== "en").map((report) => ({ lang: report.lang, slug: report.slug }));
}

type Params = Promise<{ lang: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, slug } = await params;
  return lang !== "en" ? dataReportMetadata(lang, slug) : {};
}

export default async function LocalizedDataReportPage({ params }: { params: Params }) {
  const { lang, slug } = await params;
  if (lang === "en" || !dataReportBy(lang, slug)) notFound();
  return <DataReportArticle lang={lang} slug={slug} />;
}
