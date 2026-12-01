import { ImageResponse } from "next/og";
import { readStartRequest, buildStartPlan } from "../../../../lib/start-plan";
import { isSupportedLanguage } from "../../../../lib/i18n";
import { hasArabic, visualLine } from "../../../../lib/arabic-shape.mjs";
import { ARABIC_FAMILY, cardFonts, lastFontProblem } from "../../../../lib/og-fonts";

// The picture a shared /try link shows in WhatsApp, LinkedIn, X or Slack:
// the plan's name and its first steps, so the link is worth opening, and
// the line that says where it was made. Built from the same request as the
// page; nothing is stored.
//
// Arabic plans are drawn right to left with an Arabic font fetched for the
// card (lib/og-fonts.ts, lib/arabic-shape.mjs). Lines are kept to one row
// each, because a right-to-left line drawn in visual order cannot wrap.
// Other scripts, or Arabic when the font cannot be fetched, are left out
// and the card still shows the count.

export const runtime = "nodejs";

const LATIN = /^[ -ɏ‐-‧…’“”]+$/;
const size = { width: 1200, height: 630 };
const FALLBACK_NAME = "A plan, step by step";
const FOOTER = "Made with ZAVQERA · owners, due dates and proof on every step · zavqera.com";
const FOOTER_AR = "صنعت بـ ZAVQERA · لكل خطوة مسؤول وموعد وإثبات · zavqera.com";

function clip(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

function stepsLabel(count: number, arabic: boolean) {
  if (!arabic) return `${count} steps`;
  return `${count} ${count >= 3 && count <= 10 ? "خطوات" : "خطوة"}`;
}

export async function GET(request: Request) {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const lang = isSupportedLanguage(params.lang) ? params.lang : "en";
  const startRequest = readStartRequest({ plan: params.plan, goal: params.goal, lang }, lang);
  const plan = startRequest ? buildStartPlan(startRequest) : null;
  const count = plan ? plan.actions.length : 0;

  const arabicPlan = Boolean(plan) && (hasArabic(plan!.name) || plan!.actions.slice(0, 4).some(hasArabic));
  const arabicName = arabicPlan ? visualLine(clip(plan!.name, 32)) : "";
  const arabicSteps = arabicPlan ? plan!.actions.slice(0, 4).map((step) => visualLine(clip(step, 50))) : [];
  const arabicCount = visualLine(stepsLabel(count, true));
  const arabicFooter = visualLine(FOOTER_AR);
  const arabicFamily = params.font || ARABIC_FAMILY;
  const fonts = arabicPlan ? await cardFonts([arabicName, ...arabicSteps, arabicCount, arabicFooter, FALLBACK_NAME, "ZAVQERA"].join(" "), arabicFamily) : null;

  const card = (rtl: boolean) => {
    const name = rtl ? arabicName : plan && LATIN.test(plan.name) ? clip(plan.name, 70) : "";
    const steps = rtl ? arabicSteps : plan ? plan.actions.filter((step) => LATIN.test(step)).slice(0, 4).map((step) => clip(step, 62)) : [];
    const countLabel = rtl ? arabicCount : stepsLabel(count, false);
    const footer = rtl ? arabicFooter : FOOTER;
    // Satori fails on an empty fontFamily, so it is only set for Arabic.
    const family = rtl ? { fontFamily: `${arabicFamily}, Noto Sans` } : {};
    return new ImageResponse(
      (
        <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: rtl ? "flex-end" : "flex-start", padding: "56px 72px", background: "#0d1b26", color: "#e9f3f2", ...family }}>
          <div style={{ display: "flex", width: "100%", alignItems: "center", justifyContent: "space-between", flexDirection: rtl ? "row-reverse" : "row" }}>
            <div style={{ display: "flex", fontSize: 30, letterSpacing: 8, color: "#9fe3da" }}>ZAVQERA</div>
            {count > 0 && <div style={{ display: "flex", fontSize: 28, padding: "8px 20px", borderRadius: 999, background: "rgba(79,209,197,0.16)", color: "#4fd1c5" }}>{countLabel}</div>}
          </div>
          <div style={{ display: "flex", marginTop: 36, fontSize: rtl ? 60 : name.length > 42 ? 54 : 66, fontWeight: 700, lineHeight: 1.2 }}>{name || FALLBACK_NAME}</div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: rtl ? "flex-end" : "flex-start", marginTop: 30 }}>
            {steps.map((step, index) => (
              <div key={step} style={{ display: "flex", flexDirection: rtl ? "row-reverse" : "row", alignItems: "center", marginTop: 14, fontSize: 30, color: "#cfe3e1" }}>
                <div style={{ display: "flex", width: 40, height: 40, margin: rtl ? "0 0 0 18px" : "0 18px 0 0", borderRadius: 10, alignItems: "center", justifyContent: "center", background: "#0b8f86", color: "#ffffff", fontSize: 22 }}>{String(index + 1)}</div>
                <div style={{ display: "flex" }}>{step}</div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", marginTop: "auto", fontSize: 28, color: "#9fe3da" }}>{footer}</div>
        </div>
      ),
      { ...size, ...(rtl && fonts ? { fonts } : {}) },
    );
  };
  // Each card depends on its query, so the CDN must key on it (Netlify leaves
  // the query out of the cache key unless told otherwise).
  const headers = { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400", "Netlify-Vary": "query" };
  // Drawing happens while the image is read, so a font the renderer cannot
  // use fails here; the card is then drawn again without the Arabic lines.
  if (!fonts) return new Response(await card(false).arrayBuffer(), { headers: { ...headers, "X-Card-Fonts": arabicPlan ? lastFontProblem || "none" : "latin" } });
  try {
    return new Response(await card(true).arrayBuffer(), { headers });
  } catch (error) {
    console.error("Arabic preview card failed, drawn without Arabic", error);
    return new Response(await card(false).arrayBuffer(), { headers: { ...headers, "X-Card-Fonts": `render ${String(error).slice(0, 160)}` } });
  }
}
