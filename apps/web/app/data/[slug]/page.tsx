import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DataReportArticle, dataReportMetadata } from "../../../components/data-report";
import { dataReportBy, dataReports } from "../../../lib/data-reports.mjs";

// An English data report, at /data/<slug>.
export const dynamicParams = false;

export function generateStaticParams() {
  return dataReports.filter((report) => report.lang === "en").map((report) => ({ slug: report.slug }));
}

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  return dataReportMetadata("en", slug);
}

export default async function DataReportPage({ params }: { params: Params }) {
  const { slug } = await params;
  if (!dataReportBy("en", slug)) notFound();
  return <DataReportArticle lang="en" slug={slug} />;
}
