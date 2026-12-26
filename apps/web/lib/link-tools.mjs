// The free tools that are one page and one link: the shared list, the shared
// checklist and "send someone a task". Each language they speak has an address
// of its own, because a search engine or an assistant reads an address once
// and has no language of its own.
//
// The header of every page imports this file, so it imports nothing itself;
// the words are in link-tool-words.mjs, for the server only.

export const SHARED_PATH = "/shared-list";
export const LINK_TOOL_PATHS = Object.freeze(["/live-checklist", "/ask"]);

/** The languages with an address of their own. English is at the plain one, which answers in the reader's language; the shared list speaks Arabic there too. */
export const SHARED_LANGUAGES = Object.freeze(["es", "pt", "fr", "de", "it", "nl", "pl", "tr", "nb", "sv", "da", "ja"]);
export const LINK_TOOL_LANGUAGES = Object.freeze(["es", "fr", "de", "nb", "ar"]);

export const sharedHomePath = (lang) => (SHARED_LANGUAGES.includes(lang) ? `/${lang}${SHARED_PATH}` : SHARED_PATH);
export const linkToolPath = (path, lang) => (LINK_TOOL_LANGUAGES.includes(lang) ? `/${lang}${path}` : path);

/** Where one of these pages is in another language, or null for every other page. */
export function linkToolAddress(pathname, lang) {
  const [, from, path] = /^(?:\/([a-z]{2}))?(\/[a-z-]+)$/.exec(String(pathname)) ?? [];
  if (path === SHARED_PATH && (!from || SHARED_LANGUAGES.includes(from))) return sharedHomePath(lang);
  if (LINK_TOOL_PATHS.includes(path) && (!from || LINK_TOOL_LANGUAGES.includes(from))) return linkToolPath(path, lang);
  return null;
}
