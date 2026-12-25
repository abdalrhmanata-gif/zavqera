import { itemCalendar } from "../../../../../lib/shared-list-calendar.mjs";
import { isSharedCode } from "../../../../../lib/shared-list.mjs";
import { readSharedList } from "../../../../../lib/supabase/shared-list";

// /l/<code>/calendar/<item>.ics: a real address rather than a file made in the
// page, because that is what an iPhone opens straight in its calendar.

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ code: string; item: string }> }) {
  const { code, item } = await params;
  const list = isSharedCode(code) ? await readSharedList(code) : null;
  if (list === "unavailable") return new Response(null, { status: 503 });
  const file = list && itemCalendar(list.items.find((one) => `${one.id}.ics` === item), { title: list.title, code });
  if (!file) return new Response(null, { status: 404 });
  return new Response(file, { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": "inline; filename=\"zavqera.ics\"", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
