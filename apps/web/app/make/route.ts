import { NextResponse, type NextRequest } from "next/server";
import { resolveRequestOrigin } from "../../lib/auth/redirect.mjs";
import { MAKE_SOURCE, planFromLink } from "../../lib/make-link.mjs";
import { normaliseLinkSource } from "../../lib/metrics-routes.mjs";
import { encodePlan } from "../../lib/pasted-plan-codec.mjs";

// A checklist link written by hand or by any AI assistant (lib/make-link.mjs).

export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  const incoming = request.nextUrl.searchParams;
  const target = new URL("/try", resolveRequestOrigin(request.headers, request.url));
  const plan = planFromLink(incoming);
  const code = plan ? encodePlan(plan) : null;
  if (code) {
    const source = incoming.get("utm_source");
    target.searchParams.set("utm_source", source && normaliseLinkSource(source) ? source : MAKE_SOURCE);
    target.searchParams.set("from", "assistant");
    target.searchParams.set("plan", code);
  } else {
    target.searchParams.set("link", "expired");
  }
  return NextResponse.redirect(target, { status: 307, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
