import { ImageResponse } from "next/og";
import { readStartRequest, buildStartPlan } from "../../../../lib/start-plan";
import { isSupportedLanguage } from "../../../../lib/i18n";

// The picture a shared /try link shows in WhatsApp, LinkedIn, X or Slack:
// the plan's name and its first steps, so the link is worth opening, and
// the line that says where it was made. Built from the same request as the
// page; nothing is stored. The built-in font covers Latin text only, so
// lines in another script are left out and the card still shows the count.

export const runtime = "nodejs";

const LATIN = /^[ -ɏ‐-‧…’“”]+$/;
const size = { width: 1200, height: 630 };
const FALLBACK_NAME = "A plan, step by step";
const FOOTER = "Made with ZAVQERA · owners, due dates and proof on every step · zavqera.com";

export async function GET(request: Request) {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const lang = isSupportedLanguage(params.lang) ? params.lang : "en";
  const startRequest = readStartRequest({ plan: params.plan, goal: params.goal, lang }, lang);
  const plan = startRequest ? buildStartPlan(startRequest) : null;
  const name = plan && LATIN.test(plan.name) ? plan.name.slice(0, 70) : "";
  const steps = plan ? plan.actions.filter((step) => LATIN.test(step)).slice(0, 4).map((step) => (step.length > 62 ? `${step.slice(0, 60)}…` : step)) : [];
  const count = plan ? plan.actions.length : 0;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", padding: "56px 72px", background: "#0d1b26", color: "#e9f3f2" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 30, letterSpacing: 8, color: "#9fe3da" }}>ZAVQERA</div>
          {count > 0 && <div style={{ display: "flex", fontSize: 28, padding: "8px 20px", borderRadius: 999, background: "rgba(79,209,197,0.16)", color: "#4fd1c5" }}>{`${count} steps`}</div>}
        </div>
        <div style={{ display: "flex", marginTop: 36, fontSize: name.length > 42 ? 54 : 66, fontWeight: 700, lineHeight: 1.1 }}>{name || FALLBACK_NAME}</div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 30 }}>
          {steps.map((step, index) => (
            <div key={step} style={{ display: "flex", alignItems: "center", marginTop: 14, fontSize: 30, color: "#cfe3e1" }}>
              <div style={{ display: "flex", width: 40, height: 40, marginRight: 18, borderRadius: 10, alignItems: "center", justifyContent: "center", background: "#0b8f86", color: "#ffffff", fontSize: 22 }}>{String(index + 1)}</div>
              <div style={{ display: "flex" }}>{step}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", marginTop: "auto", fontSize: 28, color: "#9fe3da" }}>{FOOTER}</div>
      </div>
    ),
    { ...size, headers: { "Cache-Control": "public, max-age=86400, immutable" } },
  );
}
