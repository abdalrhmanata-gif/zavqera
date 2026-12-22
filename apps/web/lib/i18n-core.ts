// What the browser and the server share about languages: the list, the cookie,
// {token} substitution and the lookup rule. No translation table lives here,
// so a client component may import this file freely.

export type AppLanguage = "en" | "nb" | "ar" | "es" | "fr" | "de";

export const SUPPORTED_LANGUAGES: AppLanguage[] = ["en", "nb", "ar", "es", "fr", "de"];
export const LANGUAGE_COOKIE = "zavqera-language";
export const LANGUAGE_STORAGE_KEY = "zavqera-language";

/**
 * Substitute {token} placeholders in an already-translated string. Keeping the
 * token inside the dictionary entry lets each language put the value where its
 * own word order needs it, instead of concatenating around a fixed English
 * fragment.
 */
export function fill(text: string, values: Record<string, string | number>): string {
  return Object.entries(values).reduce(
    (out, [key, value]) => out.split(`{${key}}`).join(String(value)),
    text,
  );
}

export function isSupportedLanguage(value: string | null | undefined): value is AppLanguage {
  return Boolean(value && (SUPPORTED_LANGUAGES as string[]).includes(value));
}

/** One language's table: the English source sentence to its translation. */
export type Dictionary = Record<string, string>;

/**
 * Resolve one English source string in a table, falling back to English.
 *
 * A key may carry a context after a vertical bar — "Active|one mission" — so
 * that one English word can take two translations where a language needs
 * them. Norwegian says "Aktiv" of a single mission and "Aktive" of a count of
 * them; a dictionary keyed by the English alone cannot hold both, and picking
 * either one is wrong somewhere.
 *
 * The context never reaches a reader: English falls back to the part before
 * the bar, and a missing key does the same rather than printing the marker.
 */
export function lookup(table: Dictionary, en: string): string {
  const translated = table[en];
  if (translated !== undefined) return translated;
  const bar = en.indexOf("|");
  return bar === -1 ? en : en.slice(0, bar);
}
