// The free tools that are one page and one link: the shared list, the shared
// checklist and "send someone a task", and the list button for recipe sites.
// Each language they speak has an address of its own, because a search engine or an assistant reads an address once
// and has no language of its own.
//
// The header of every page imports this file, so it imports nothing itself;
// the words are in link-tool-words.mjs, for the server only.

export const SHARED_PATH = "/shared-list";
export const LINK_TOOL_PATHS = Object.freeze(["/live-checklist", "/ask"]);
export const RECIPE_BUTTON_PATH = "/recipe-button";

/** The languages with an address of their own. English is at the plain one, which answers in the reader's language; the shared list speaks Arabic there too. */
export const SHARED_LANGUAGES = Object.freeze(["es", "pt", "fr", "de", "it", "nl", "pl", "tr", "nb", "sv", "da", "ja"]);
export const LINK_TOOL_LANGUAGES = Object.freeze(["es", "fr", "de", "nb", "ar"]);
/** The plain address of the recipe button is always English. */
export const RECIPE_BUTTON_LANGUAGES = Object.freeze(["es", "fr", "de"]);

export const sharedHomePath = (lang) => (SHARED_LANGUAGES.includes(lang) ? `/${lang}${SHARED_PATH}` : SHARED_PATH);
export const linkToolPath = (path, lang) => (LINK_TOOL_LANGUAGES.includes(lang) ? `/${lang}${path}` : path);
export const recipeButtonPath = (lang) => (RECIPE_BUTTON_LANGUAGES.includes(lang) ? `/${lang}${RECIPE_BUTTON_PATH}` : RECIPE_BUTTON_PATH);

/** Where one of these pages is in another language, or null for every other page. */
export function linkToolAddress(pathname, lang) {
  const [, from, path] = /^(?:\/([a-z]{2}))?(\/[a-z-]+)$/.exec(String(pathname)) ?? [];
  if (path === SHARED_PATH && (!from || SHARED_LANGUAGES.includes(from))) return sharedHomePath(lang);
  if (LINK_TOOL_PATHS.includes(path) && (!from || LINK_TOOL_LANGUAGES.includes(from))) return linkToolPath(path, lang);
  if (path === RECIPE_BUTTON_PATH && (!from || RECIPE_BUTTON_LANGUAGES.includes(from))) return recipeButtonPath(lang);
  return null;
}
