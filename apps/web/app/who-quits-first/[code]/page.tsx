import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { QuitsRoom } from "../../../components/quits-room";
import { SITE_URL } from "../../../lib/guides";
import { readQuitRoom } from "../../../lib/supabase/quits";
import { QUITS_LABELS as L, QUITS_PATH, isRoomCode } from "../../../lib/who-quits-first.mjs";

// One room. Whoever has the link can look, so search engines are kept out and
// the preview in a chat never shows a name or a goal.

export const dynamic = "force-dynamic";

const image = { url: `${SITE_URL}${QUITS_PATH}/card`, width: 1200, height: 630, alt: L.metaDescription };

export const metadata: Metadata = {
  title: { absolute: L.title },
  description: L.lead,
  robots: { index: false, follow: false },
  openGraph: { title: L.title, description: L.lead, type: "website", siteName: "ZAVQERA", images: [image] },
  twitter: { card: "summary_large_image", title: L.title, description: L.lead, images: [image.url] },
};

export default async function QuitRoomPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!isRoomCode(code)) notFound();
  const room = await readQuitRoom(code);
  if (!room) notFound();
  return <article className="guide-page quits-page" lang="en" dir="ltr">
    <header className="quits-head quits-head-small"><h1><Link href={QUITS_PATH} prefetch={false}>{L.title}</Link></h1></header>
    {room === "unavailable" ? <p role="alert">{L.errors.UNAVAILABLE}</p> : <QuitsRoom code={code} initial={room} />}
  </article>;
}
