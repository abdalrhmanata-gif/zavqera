import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DataReportArticle, dataReportMetadata } from "../../../components/data-report";
import { DataStoryArticle, dataStoryMetadata } from "../../../components/data-story";
import { dataReportBy, dataReports } from "../../../lib/data-reports.mjs";
import { dataStories, dataStoryBySlug } from "../../../lib/data-stories.mjs";

// An English data report, at /data/<slug>: the smilefjes report in English,
// and the US reports.
export const dynamicParams = false;

export function generateStaticParams() {
  return [
    ...dataReports.filter((report) => report.lang === "en").map((report) => ({ slug: report.slug })),
    ...dataStories.map((story) => ({ slug: story.slug })),
  ];
}

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  return dataStoryBySlug(slug) ? dataStoryMetadata(slug) : dataReportMetadata("en", slug);
}

export default async function DataReportPage({ params }: { params: Params }) {
  const { slug } = await params;
  if (dataStoryBySlug(slug)) return <DataStoryArticle slug={slug} />;
  if (!dataReportBy("en", slug)) notFound();
  return <DataReportArticle lang="en" slug={slug} />;
}
