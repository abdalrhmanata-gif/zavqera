// The shared list speaks fourteen languages, more than the rest of the site:
// the person who gets the link did not choose ZAVQERA, so the page has to meet
// them in their own. Read on the server only; the browser gets one language.

import { languagesFromAcceptHeader } from "../language-preference.mjs";
import ar from "./ar.mjs";
import da from "./da.mjs";
import de from "./de.mjs";
import en from "./en.mjs";
import es from "./es.mjs";
import fr from "./fr.mjs";
import it from "./it.mjs";
import ja from "./ja.mjs";
import nb from "./nb.mjs";
import nl from "./nl.mjs";
import pl from "./pl.mjs";
import pt from "./pt.mjs";
import sv from "./sv.mjs";
import tr from "./tr.mjs";

export const LIST_WORDS_BY_LANG = Object.freeze({ en, es, pt, fr, de, it, nl, pl, tr, nb, sv, da, ja, ar });
export const isListLanguage = (value) => typeof value === "string" && Object.hasOwn(LIST_WORDS_BY_LANG, value);
export const listDirection = (lang) => (lang === "ar" ? "rtl" : "ltr");

/** What the reader chose here, then what they chose on the rest of the site, then the first of their browser's languages we have. */
export function listLanguage({ own, site, header, fallback = "en" }) {
  for (const chosen of [own, site]) if (isListLanguage(chosen)) return chosen;
  for (const tag of languagesFromAcceptHeader(header)) {
    const code = tag.toLowerCase().split("-")[0];
    const known = code === "no" || code === "nn" ? "nb" : code;
    if (isListLanguage(known)) return known;
  }
  return isListLanguage(fallback) ? fallback : "en";
}
