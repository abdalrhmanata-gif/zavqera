import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReadyListPage, readyPageMetadata } from "../../../components/ready-lists-page";
import { READY_PAGES, readyPageBySlug } from "../../../lib/ready-lists.mjs";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => READY_PAGES.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const list = readyPageBySlug((await params).slug);
  return list ? readyPageMetadata(list) : {};
}

export default async function Page({ params }: PageProps) {
  const list = readyPageBySlug((await params).slug);
  if (!list) notFound();
  return <ReadyListPage list={list} />;
}
