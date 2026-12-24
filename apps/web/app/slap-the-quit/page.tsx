import type { Metadata } from "next";
import { SlapTheQuitGame } from "../../components/slap-the-quit-game";
import { SITE_URL } from "../../lib/guides";
import { SLAP_LABELS as L, SLAP_PATH } from "../../lib/slap-the-quit.mjs";

// The hand game from our cartoon. English only; every word is in
// lib/slap-the-quit.mjs.

const image = { url: `${SITE_URL}/slap-the-quit/card.jpg`, width: 1200, height: 630, alt: L.metaDescription };

export const metadata: Metadata = {
  title: { absolute: L.metaTitle },
  description: L.metaDescription,
  alternates: { canonical: SLAP_PATH },
  openGraph: { title: L.metaTitle, description: L.metaDescription, url: `${SITE_URL}${SLAP_PATH}`, type: "website", siteName: "ZAVQERA", locale: "en", images: [image] },
  twitter: { card: "summary_large_image", title: L.metaTitle, description: L.metaDescription, images: [image.url] },
};

export default function SlapTheQuitPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "VideoGame",
    name: L.title,
    description: L.metaDescription,
    url: `${SITE_URL}${SLAP_PATH}`,
    image: image.url,
    inLanguage: "en",
    applicationCategory: "Game",
    operatingSystem: "Any",
    playMode: "SinglePlayer",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: { "@type": "Organization", name: "ZAVQERA", url: SITE_URL },
  };
  return <article className="slap-page" lang="en" dir="ltr">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <SlapTheQuitGame />
    <section className="slap-how">
      <h2>{L.howTitle}</h2>
      <ul>{L.how.map((line) => <li key={line}>{line}</li>)}</ul>
      <p>{L.privacy}</p>
    </section>
  </article>;
}
