// The ZAVQERA browser extension (apps/extension). Its store pages; null for a
// store that has not listed it yet, and the pages say so.
// Chrome: approved and live since 1 Dec 2026 (item ljhcgepihnadgoihfacefknmcoonencn).
export const CHROME_STORE_URL = "https://chromewebstore.google.com/detail/ljhcgepihnadgoihfacefknmcoonencn";
// Edge: approved and live since 8 Dec 2026 (product anbapenbophbpeedjlfehhjbedmmfglh).
export const EDGE_STORE_URL = "https://microsoftedge.microsoft.com/addons/detail/anbapenbophbpeedjlfehhjbedmmfglh";

// Version 1.1.0 saves answers as PDF, Word and Excel. Live in Chrome since
// 23 Dec and in Edge since 30 Dec 2026. Set to false if a store falls behind
// again, and the pages say so.
export const EDGE_SAVES_FILES = true;

// Version 1.2.0 puts the buttons in Microsoft Copilot too. Set to true when
// both stores have it live, and /copilot-to-pdf-word-excel says so.
export const EXTENSION_IN_COPILOT = false;

// Where the store shows its reviews, for the one-time "a review helps" note.
export const CHROME_REVIEWS_URL = `${CHROME_STORE_URL}/reviews`;

/** Microsoft Edge (not Opera or Samsung, which also say "Chrome"). */
export function isEdge(userAgent = "") {
  return /Edg\//.test(userAgent);
}

/**
 * The store to send this browser to: Edge users get the Edge Add-ons page
 * (installing from their own store needs no extra "allow other stores" step),
 * everyone else the Chrome Web Store. Reviews live on the same pages.
 */
export function extensionStore(userAgent = "") {
  if (EDGE_STORE_URL && isEdge(userAgent)) return { browser: "edge", url: EDGE_STORE_URL, reviewsUrl: EDGE_STORE_URL };
  return { browser: "chrome", url: CHROME_STORE_URL, reviewsUrl: CHROME_REVIEWS_URL };
}

// Browser storage keys used by the install note. Nothing leaves the browser.
export const EXTENSION_KEYS = {
  installed: "zq-ext-installed",
  uses: "zq-ext-uses",
  dismissed: "zq-ext-note-dismissed",
  reviewAsked: "zq-ext-review-asked",
};

// The review note shows once, after this many plans sent by the extension.
export const REVIEW_AFTER_USES = 3;

/**
 * Whether to show the "add the extension" note: only on desktop Chrome or
 * Edge (where the Chrome Web Store installs it), only when it is not known to
 * be installed, and only until the person says "Not now".
 */
export function shouldOfferExtension({ userAgent = "", mobile = false, installed = false, dismissed = false } = {}) {
  if (!CHROME_STORE_URL || mobile || installed || dismissed) return false;
  if (/Android|iPhone|iPad|Mobile/i.test(userAgent)) return false;
  return /Chrome\/|Edg\//.test(userAgent) && !/OPR\/|SamsungBrowser/.test(userAgent);
}

/** Whether to show the one-time review note to someone who uses the extension. */
export function shouldAskForReview({ installed = false, uses = 0, asked = false } = {}) {
  return Boolean(CHROME_STORE_URL) && installed && !asked && uses >= REVIEW_AFTER_USES;
}
