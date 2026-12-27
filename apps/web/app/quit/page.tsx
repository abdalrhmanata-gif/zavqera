import type { Metadata } from "next";
import { DailyQuit } from "../../components/daily-quit";
import { QUIT_LABELS as L, QUIT_PATH } from "../../lib/daily-quit.mjs";
import { SITE_URL } from "../../lib/guides";

// The address printed on every paper: zavqera.com/quit. English only; the
// words are in lib/daily-quit.mjs.

const image = { url: `${SITE_URL}${QUIT_PATH}/card/paper`, width: 1200, height: 630, alt: L.metaDescription };

export const metadata: Metadata = {
  title: { absolute: L.metaTitle },
  description: L.metaDescription,
  alternates: { canonical: QUIT_PATH },
  openGraph: { title: L.metaTitle, description: L.metaDescription, url: `${SITE_URL}${QUIT_PATH}`, type: "website", siteName: "ZAVQERA", locale: "en", images: [image] },
  twitter: { card: "summary_large_image", title: L.metaTitle, description: L.metaDescription, images: [image.url] },
};

export default function QuitPage() {
  return <DailyQuit />;
}
