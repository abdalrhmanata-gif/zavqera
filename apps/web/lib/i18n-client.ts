import type { AppLanguage, Dictionary } from "./i18n-core";

// The tables the browser holds. English needs none: the source strings are
// English. Any other language is one file, fetched when it is first needed.
const tables: Partial<Record<AppLanguage, Dictionary>> = { en: {} };

// Client components are also rendered on the server, where the text has to be
// there at once. The bundler replaces `typeof window` in the browser build and
// drops this branch, so the tables stay out of what a visitor downloads.
if (typeof window === "undefined") {
  Object.assign(tables, (require("./i18n") as typeof import("./i18n")).DICTIONARIES);
}

const loaders: Record<Exclude<AppLanguage, "en">, () => Promise<{ default: Dictionary }>> = {
  nb: () => import("./i18n-tables/nb"),
  ar: () => import("./i18n-tables/ar"),
  es: () => import("./i18n-tables/es"),
  fr: () => import("./i18n-tables/fr"),
  de: () => import("./i18n-tables/de"),
};

const pending: Partial<Record<AppLanguage, Promise<void>>> = {};

/** The table for a language if it is already here. */
export function dictionaryFor(language: AppLanguage): Dictionary | undefined {
  return tables[language];
}

/**
 * Fetch a language's table once. It never rejects: a table that cannot be
 * fetched (offline, or a file replaced by a newer deploy) is tried a second
 * time and then left empty, which reads as English. A page in English still
 * works; a page waiting for its table does not.
 */
export function loadDictionary(language: AppLanguage): Promise<void> {
  if (tables[language] || language === "en") return Promise.resolve();
  const load = loaders[language];
  return pending[language] ??= load().catch(load).then(
    (table) => { tables[language] = table.default; },
    () => { tables[language] = {}; },
  );
}
