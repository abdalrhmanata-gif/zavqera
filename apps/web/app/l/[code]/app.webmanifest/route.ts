import { isSharedCode } from "../../../../lib/shared-list.mjs";
import { readSharedList } from "../../../../lib/supabase/shared-list";

// Each list can stand on a home screen under its own name, and opens there
// without the browser around it.

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const list = isSharedCode(code) ? await readSharedList(code) : null;
  if (!list || list === "unavailable") return new Response(null, { status: list ? 503 : 404 });
  const icon = (size: number, purpose: string) => ({ src: `/brand/list-icon-${size}.png`, sizes: `${size}x${size}`, type: "image/png", purpose });
  return Response.json({
    id: `/l/${code}`, start_url: `/l/${code}`, scope: `/l/${code}`,
    name: list.title, short_name: list.title.slice(0, 24),
    display: "standalone", background_color: "#ffffff", theme_color: "#0b8f86",
    icons: [icon(192, "any"), icon(512, "any"), icon(512, "maskable")],
  }, { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
