import localFont from "next/font/local";

// The site's own typefaces, served from zavqera.com, so every visitor sees the
// same page and no font service sees the visitor. The stylesheet named Inter
// for months without any file behind it: Windows drew Segoe UI, an iPhone San
// Francisco, and buttons Arial. All are SIL Open Font License (OFL.txt).

/** Text in Latin script. */
export const inter = localFont({
  src: "./inter-latin-wght-normal.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-inter",
});

/** Headings and the wordmark in Latin script. */
export const readex = localFont({
  src: "./readex-pro-latin-wght-normal.woff2",
  weight: "160 700",
  display: "swap",
  variable: "--font-readex",
});

/**
 * All Arabic text: the same design as the headings, so the Arabic site is the
 * same brand. Limited to Arabic characters and not preloaded, so only a page
 * that shows Arabic fetches it.
 */
export const readexArabic = localFont({
  src: "./readex-pro-arabic-wght-normal.woff2",
  weight: "160 700",
  display: "swap",
  variable: "--font-arabic",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0600-06FF, U+0750-077F, U+08A0-08FF, U+200C-200E, U+FB50-FDFF, U+FE70-FEFC" }],
});

/** The masthead and headlines of The Daily Quit, and nothing else: only that page fetches it. */
export const gloock = localFont({
  src: "./gloock-latin-400-normal.woff2",
  weight: "400",
  display: "swap",
  variable: "--font-gloock",
  preload: false,
  fallback: ["Georgia", "Times New Roman", "serif"],
});
