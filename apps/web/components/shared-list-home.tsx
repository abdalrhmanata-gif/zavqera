"use client";

import { useEffect, useState } from "react";
import type { ListWords } from "../lib/shared-list-words/index.mjs";

type InstallEvent = Event & { prompt(): Promise<unknown> };

/**
 * The list on the home screen, and without a connection. The worker keeps the
 * page and its code on the device; it is allowed nothing outside /l/.
 */
export function SharedListHome({ words: W }: { words: ListWords }) {
  const [install, setInstall] = useState<InstallEvent | null>(null);
  const [offer, setOffer] = useState(false);
  const [how, setHow] = useState(false);

  useEffect(() => {
    const inside = window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
    setOffer(!inside && window.matchMedia("(pointer: coarse)").matches);
    const ready = (event: Event) => { event.preventDefault(); setInstall(event as InstallEvent); setOffer(true); };
    const installed = () => setOffer(false);
    window.addEventListener("beforeinstallprompt", ready);
    window.addEventListener("appinstalled", installed);
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/l/sw.js", { scope: "/l/" }).then(() => navigator.serviceWorker.ready).then((worker) => {
        // The first visit was not seen by the worker, so it is told what the page is made of.
        const files = performance.getEntriesByType("resource").map((entry) => entry.name).filter((url) => url.startsWith(`${window.location.origin}/_next/static/`));
        worker.active?.postMessage({ keep: [window.location.origin + window.location.pathname, ...files] });
      }).catch(() => { /* the list works without it */ });
    }
    return () => { window.removeEventListener("beforeinstallprompt", ready); window.removeEventListener("appinstalled", installed); };
  }, []);

  if (!offer) return null;
  return <section className="sl-home">
    <button type="button" className="ask-second" aria-expanded={install ? undefined : how} onClick={() => { if (install) { void install.prompt(); setInstall(null); } else setHow(!how); }}>{W.home}</button>
    <p>{how ? W.homeHow : W.homeText}</p>
  </section>;
}
