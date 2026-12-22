// Every translation table and a plain lookup, for server code.
//
// Do not import this file from a client component. It pulls in all five
// tables, and until 22 Dec 2026 that is what every page did: 1.1 MB of
// JavaScript (about 350 KB compressed) on each first visit, for a reader who
// sees one language. Client components use lib/i18n-core.ts for the helpers
// and components/localized-text.tsx for the text; test/client-bundle.test.mjs
// fails if a table finds its way back.
import NB from "./i18n-tables/nb";
import AR from "./i18n-tables/ar";
import ES from "./i18n-tables/es";
import FR from "./i18n-tables/fr";
import DE from "./i18n-tables/de";
import { lookup, type AppLanguage, type Dictionary } from "./i18n-core";

export * from "./i18n-core";

export const DICTIONARIES: Record<AppLanguage, Dictionary> = {
  en: {}, nb: NB, ar: AR, es: ES, fr: FR, de: DE,
};

/** One English source string in a language, falling back to English. */
export function translate(en: string, language: AppLanguage): string {
  return lookup(DICTIONARIES[language], en);
}
