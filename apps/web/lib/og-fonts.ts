import { hasArabic } from "./arabic-shape.mjs";

// Fonts for a preview card that shows Arabic. The card renderer's built-in
// font covers Latin only, and giving it any font replaces that one, so both
// Noto Sans and Noto Sans Arabic are fetched, cut down to the characters on
// the card. If Google Fonts does not answer quickly, the card is drawn
// without the Arabic lines rather than failing.

type CardFont = { name: string; data: ArrayBuffer; weight: 400; style: "normal" };

export async function cardFonts(text: string): Promise<CardFont[] | null> {
  if (!hasArabic(text) && !/[ﭐ-﷿ﹰ-﻿]/.test(text)) return null;
  const chars = Array.from(new Set(Array.from(`${text}0123456789 ·`))).join("");
  const url = `https://fonts.googleapis.com/css2?family=Noto+Sans&family=Noto+Sans+Arabic&text=${encodeURIComponent(chars)}`;
  try {
    // Without a browser's user agent, Google answers with TrueType files,
    // which the renderer reads (it does not read WOFF2).
    const css = await fetch(url, { signal: AbortSignal.timeout(3000) }).then((response) => (response.ok ? response.text() : ""));
    const faces = Array.from(css.matchAll(/font-family:\s*'([^']+)'[\s\S]*?src:\s*url\(([^)]+)\)/g));
    const fonts = await Promise.all(faces.map(async ([, name, src]) => ({
      name,
      data: await fetch(src, { signal: AbortSignal.timeout(3000) }).then((response) => response.arrayBuffer()),
      weight: 400 as const,
      style: "normal" as const,
    })));
    return fonts.some((font) => font.name.includes("Arabic")) ? fonts : null;
  } catch {
    return null;
  }
}
