"use client";

import { isSupportedLanguage } from "../lib/i18n-core";
import { LIST_LANGUAGE_COOKIE } from "../lib/shared-list-names.mjs";
import { rememberSiteLanguage } from "./site-language";

/**
 * This page in its other languages, as plain links: a search engine follows
 * them, and they work without JavaScript. Pressing one is a choice, so it is
 * remembered: for the list pages alone, or for the whole site.
 */
export function PageLanguages({ label, current, items, keep }: { label: string; current: string; items: { lang: string; name: string; href: string }[]; keep: "list" | "site" }) {
  function remember(lang: string) {
    if (keep === "list") document.cookie = `${LIST_LANGUAGE_COOKIE}=${lang}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`;
    else if (isSupportedLanguage(lang)) rememberSiteLanguage(lang);
  }
  return <nav className="page-languages" aria-label={label}>
    <ul>{items.map((item) => <li key={item.lang}>
      {item.lang === current
        ? <span lang={item.lang} aria-current="page">{item.name}</span>
        : <a href={item.href} hrefLang={item.lang} lang={item.lang} onClick={() => remember(item.lang)}>{item.name}</a>}
    </li>)}</ul>
  </nav>;
}
