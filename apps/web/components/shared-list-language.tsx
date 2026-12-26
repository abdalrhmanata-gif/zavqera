"use client";

import { LIST_LANGUAGE_COOKIE, LIST_LANGUAGE_NAMES } from "../lib/shared-list-names.mjs";

/** The language of the list pages only. Written on the device when somebody chooses one, never before. */
export function SharedListLanguage({ lang, label }: { lang: string; label: string }) {
  return <select aria-label={label} defaultValue={lang} onChange={(event) => {
    document.cookie = `${LIST_LANGUAGE_COOKIE}=${event.target.value}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`;
    window.location.reload();
  }}>{Object.entries(LIST_LANGUAGE_NAMES).map(([code, name]) => <option key={code} value={code} lang={code}>{name}</option>)}</select>;
}
