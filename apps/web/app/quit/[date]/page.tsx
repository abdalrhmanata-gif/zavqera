import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DailyQuit } from "../../../components/daily-quit";
import { QUIT_LABELS as L, QUIT_PATH, dayFromCode, quitDatePath } from "../../../lib/daily-quit.mjs";
import { SITE_URL } from "../../../lib/guides";
import { dateText } from "../../../lib/slap-the-quit.mjs";

// A date somebody sent to a friend: /quit/01-14. The address holds the date
// and nothing about the sender. Not indexed: it is the same page 365 times.

type Props = { params: Promise<{ date: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const day = dayFromCode((await params).date);
  if (day === null) return {};
  const title = L.friendHeadline(dateText(day));
  const image = `${SITE_URL}${QUIT_PATH}/card/${(await params).date}`;
  return {
    title: { absolute: `${title} ${L.name}` },
    description: L.cardLine,
    robots: { index: false, follow: true },
    alternates: { canonical: QUIT_PATH },
    openGraph: { title, description: L.cardLine, url: `${SITE_URL}${quitDatePath(day)}`, type: "website", siteName: "ZAVQERA", locale: "en", images: [{ url: image, width: 1200, height: 630, alt: title }] },
    twitter: { card: "summary_large_image", title, description: L.cardLine, images: [image] },
  };
}

export default async function QuitDatePage({ params }: Props) {
  const day = dayFromCode((await params).date);
  if (day === null) notFound();
  return <DailyQuit friend={day} />;
}
