"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Reports that a page was opened. It writes nothing to the device — no cookie,
// no localStorage, no identifier — which is the whole reason this product
// needs no consent banner. If the request fails, or an extension blocks it,
// nothing visible happens: a counter is never worth a broken page.

// Where this visit came from, read once when the page loads. document.referrer
// keeps its first value while someone moves around the site, so every later
// page used to be counted as another arrival from Google. Read here and not in
// an effect, because /try/import cleans the address bar in its own effect.
let landing = typeof window === "undefined" ? null : {
  path: window.location.pathname,
  referrer: document.referrer || "",
  source: new URLSearchParams(window.location.search).get("utm_source") || "",
};

export function PageMetrics() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    report(pathname);
  }, [pathname]);

  return null;
}

/**
 * Counts one moment that is not a page of its own, under a name listed in
 * lib/metrics-routes.mjs: a plan shown on /try from a goal ("/try/goal") or
 * from a pasted plan ("/try/pasted"). Same counter, same rules: no cookie,
 * no identifier, nothing about what the plan says. `source` names the
 * assistant a list was made in, when its short link does not say so itself.
 */
export function CountView({ path, source }: { path: string; source?: string }) {
  useEffect(() => {
    report(path, source);
  }, [path, source]);
  return null;
}

/** The same count for a moment that happens in a click, such as a shared score. */
export function countMoment(path: string) {
  report(path);
}

function report(path: string, source = "") {
  // Browsers driven by a program say so.
  if (navigator.webdriver) return;
  // Once the visitor has moved on, the rest of the visit is "internal".
  if (landing && landing.path !== window.location.pathname) landing = null;
  const body = JSON.stringify({
    path,
    referrer: landing ? landing.referrer : window.location.origin,
    source: landing ? landing.source || source : "",
  });
  try {
    // sendBeacon survives the page being closed straight away, which is
    // exactly the visit a landing page most needs to count.
    if (navigator.sendBeacon?.("/api/metrics", new Blob([body], { type: "application/json" }))) return;
  } catch {
    // Fall through to fetch.
  }
  void fetch("/api/metrics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {});
}
