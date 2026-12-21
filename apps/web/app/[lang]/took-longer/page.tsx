import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TookLongerPage, tookLongerMetadata } from "../../../components/took-longer-page";

// The daily game in Arabic. English lives at /took-longer.
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ lang: "ar" }];
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return lang === "ar" ? tookLongerMetadata("ar") : {};
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (lang !== "ar") notFound();
  return <TookLongerPage lang="ar" />;
}
