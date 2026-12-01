import { hasArabic } from "./arabic-shape.mjs";

// Fonts for a preview card that shows Arabic. The card renderer's built-in
// font covers Latin only, and giving it any font replaces that one, so both
// Noto Sans and Noto Sans Arabic are fetched, cut down to the characters on
// the card. If Google Fonts does not answer quickly, the card is drawn
// without the Arabic lines rather than failing.

/** The Arabic face: one whose tables the card renderer can read. */
export const ARABIC_FAMILY = "Cairo";

const OLD_SAFARI = "Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8; en-us) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1";

/** TrueType (00 01 00 00, "true") or OpenType ("OTTO"), by the file's first four bytes. */
export function isSfnt(data: ArrayBuffer) {
  if (data.byteLength < 4) return false;
  const tag = new DataView(data).getUint32(0);
  return tag === 0x00010000 || tag === 0x74727565 || tag === 0x4f54544f;
}

type CardFont = { name: string; data: ArrayBuffer; weight: 400; style: "normal" };

/** Why the last call gave no fonts, for the card's X-Card-Fonts header. */
export let lastFontProblem = "";

export async function cardFonts(text: string, arabicFamily = ARABIC_FAMILY): Promise<CardFont[] | null> {
  lastFontProblem = "";
  if (!hasArabic(text) && !/[ﭐ-﷿ﹰ-﻿]/.test(text)) return null;
  const chars = Array.from(new Set(Array.from(`${text}0123456789 ·`))).join("");
  const url = `https://fonts.googleapis.com/css2?family=Noto+Sans&family=${encodeURIComponent(arabicFamily).replace(/%20/g, "+")}&text=${encodeURIComponent(chars)}`;
  try {
    // Google picks the font format from the browser named in the request.
    // An old Safari is answered with TrueType, which the renderer reads; it
    // cannot read the WOFF2 that current browsers get.
    const css = await fetch(url, { headers: { "User-Agent": OLD_SAFARI }, signal: AbortSignal.timeout(3000) }).then((response) => (response.ok ? response.text() : ""));
    const faces = Array.from(css.matchAll(/font-family:\s*'([^']+)'[\s\S]*?src:\s*url\(([^)]+)\)/g));
    const fonts = await Promise.all(faces.map(async ([, name, src]) => ({
      name,
      data: await fetch(src, { signal: AbortSignal.timeout(3000) }).then((response) => response.arrayBuffer()),
      weight: 400 as const,
      style: "normal" as const,
    })));
    // Anything but TrueType or OpenType would make the card fail to draw.
    const readable = fonts.filter((font) => isSfnt(font.data));
    if (readable.length === fonts.length && readable.some((font) => font.name === arabicFamily)) return readable;
    lastFontProblem = `unusable ${css.length} ${JSON.stringify(fonts.map((font) => [font.name, font.data.byteLength, isSfnt(font.data)]))}`;
    return null;
  } catch (error) {
    lastFontProblem = `fetch ${String(error).slice(0, 120)}`;
    return null;
  }
}
