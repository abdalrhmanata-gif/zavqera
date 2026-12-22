import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { resolveRequestOrigin } from "../../../lib/auth/redirect.mjs";
import { normaliseLinkSource } from "../../../lib/metrics-routes.mjs";
import { encodePlan } from "../../../lib/pasted-plan-codec.mjs";
import { supabasePublishableKey, supabaseUrl } from "../../../lib/supabase/config";

// zavqera.com/p/<code>: a plan made in ChatGPT, Claude or another assistant
// with create_checklist_link. The short link opens the page every pasted
// plan opens on; after 30 days it says that it has expired.

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const target = new URL("/try", resolveRequestOrigin(request.headers, request.url));
  let plan: string | null = null;
  if (supabaseUrl && supabasePublishableKey && /^[a-z2-9]{12}$/.test(code)) {
    const client = createClient(supabaseUrl, supabasePublishableKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
    const { data } = await client.rpc("read_plan_link", { p_code: code });
    const found = data as { title?: unknown; steps?: unknown; source?: unknown } | null;
    if (found && typeof found.title === "string" && Array.isArray(found.steps)) {
      plan = encodePlan({ title: found.title, steps: found.steps.filter((step): step is string => typeof step === "string") });
      if (plan && typeof found.source === "string" && normaliseLinkSource(found.source)) target.searchParams.set("utm_source", found.source);
    }
  }
  if (plan) {
    target.searchParams.set("from", "assistant");
    target.searchParams.set("plan", plan);
  } else {
    target.searchParams.set("link", "expired");
  }
  return NextResponse.redirect(target, { status: 307, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
