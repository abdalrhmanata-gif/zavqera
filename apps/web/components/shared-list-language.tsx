"use client";

import { LIST_LANGUAGE_COOKIE, LIST_LANGUAGE_NAMES } from "../lib/shared-list-names.mjs";
import { sharedHomePath } from "../lib/shared-list.mjs";

/** The language of the list pages only. Written on the device when somebody chooses one, never before. On the front page each language has its own address. */
export function SharedListLanguage({ lang, label, home = false }: { lang: string; label: string; home?: boolean }) {
  return <select aria-label={label} defaultValue={lang} onChange={(event) => {
    document.cookie = `${LIST_LANGUAGE_COOKIE}=${event.target.value}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`;
    if (home) window.location.assign(sharedHomePath(event.target.value));
    else window.location.reload();
  }}>{Object.entries(LIST_LANGUAGE_NAMES).map(([code, name]) => <option key={code} value={code} lang={code}>{name}</option>)}</select>;
}
