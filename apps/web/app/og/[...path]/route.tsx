import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { hasArabic, visualLine } from "../../../lib/arabic-shape.mjs";
import { shareCards } from "../../../lib/share-cards";

// The share picture of one public page, at /og/<the page's path>. Every card
// is drawn during the build from the page's own words (lib/share-cards.ts);
// any other path is a 404.

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return Array.from(shareCards().keys()).map((path) => ({ path: path.split("/").filter(Boolean) }));
}

// Inter and Cairo, SIL Open Font License (lib/card-fonts/OFL.txt). Read during
// the build only. The Cairo files here also name the stand-alone shape of each
// letter (U+FE8D and its kin), which the published files leave out: the
// renderer draws one shape at a time and showed an empty box for those.
const SITE = "zavqera.com";
type Weight = 500 | 700;
const FACES = [["Inter", "inter-latin"], ["CairoLatin", "cairo-latin"], ["Cairo", "cairo-arabic"]] as const;
let fonts: Promise<{ name: string; data: Buffer; weight: Weight; style: "normal" }[]> | null = null;
const readFonts = () => fonts ??= Promise.all(FACES.flatMap(([name, file]) => ([500, 700] as Weight[]).map(async (weight) => ({
  name, weight, style: "normal" as const,
  data: await readFile(join(process.cwd(), "lib", "card-fonts", `${file}-${weight}-normal.woff`)),
}))));

/**
 * Break a sentence into rows here rather than in the renderer: an Arabic row
 * is drawn in visual order, so it cannot be wrapped after it is laid out.
 */
function rows(text: string, width: number, most: number) {
  const lines: string[] = [];
  for (const word of text.split(/\s+/)) {
    const last = lines[lines.length - 1];
    if (last !== undefined && `${last} ${word}`.length <= width) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  if (lines.length <= most) return lines;
  const kept = lines.slice(0, most);
  kept[most - 1] = `${kept[most - 1].replace(/[\s,،:;.]+$/, "")}…`;
  return kept;
}

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const card = shareCards().get(`/${(await params).path.join("/")}`);
  if (!card) return new Response(null, { status: 404 });
  const rtl = card.lang === "ar";
  const shown = (line: string) => (hasArabic(line) ? visualLine(line) : line);
  // A title that takes many rows leaves less room for the points.
  const large = card.title.length <= 44;
  const title = rows(card.title, large ? 24 : 34, 4).map(shown);
  const points = card.points.slice(0, title.length > 3 ? 2 : 3).map((point) => shown(rows(point, 56, 1)[0]));
  const side = rtl ? "flex-end" : "flex-start";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: rtl ? "44px 72px 44px" : "64px 72px 56px", background: "#0b4f4b", color: "#ffffff", fontFamily: rtl ? ["Cairo", "CairoLatin"].join(",") : "Inter" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: side, fontSize: large ? 82 : 62, fontWeight: 700, lineHeight: rtl ? 1.35 : 1.12, letterSpacing: rtl ? 0 : -2 }}>
          {title.map((line, index) => <div key={index} style={{ display: "flex", whiteSpace: "pre" }}>{line}</div>)}
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: side }}>
          {points.map((point, index) => (
            <div key={index} style={{ display: "flex", flexDirection: rtl ? "row-reverse" : "row", alignItems: "center", marginTop: rtl ? 6 : 14, lineHeight: rtl ? 1.5 : 1.3, fontSize: 32, fontWeight: 500, color: "#d8f1ed" }}>
              <div style={{ display: "flex", width: 36, height: 36, margin: rtl ? "0 0 0 18px" : "0 18px 0 0", borderRadius: 9, alignItems: "center", justifyContent: "center", background: "#9fe3da" }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0b4f4b" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
              </div>
              <div style={{ display: "flex", whiteSpace: "pre" }}>{point}</div>
            </div>
          ))}
          <div style={{ display: "flex", width: "100%", justifyContent: "space-between", flexDirection: rtl ? "row-reverse" : "row", marginTop: rtl ? 20 : 34, paddingTop: rtl ? 14 : 22, borderTop: "2px solid rgba(159,227,218,.35)", fontSize: 30, color: "#9fe3da", fontFamily: rtl ? "CairoLatin" : "Inter" }}>
            <div style={{ display: "flex", fontWeight: 700, letterSpacing: 4 }}>ZAVQERA</div>
            <div style={{ display: "flex", fontWeight: 500 }}>{SITE}</div>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: await readFonts() },
  );
}
