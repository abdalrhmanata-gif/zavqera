import { NextResponse } from "next/server";
import { listSource } from "../../../lib/live-list.mjs";
import { SHARED_LIMITS, SHARED_VIAS, cleanText, isSharedCode, parseSharedList, sentChanges } from "../../../lib/shared-list.mjs";
import { isListLanguage } from "../../../lib/shared-list-words/index.mjs";
import { readSharedList, sharedClient } from "../../../lib/supabase/shared-list";

// What happens to a shared list: made, looked at, changed. No cookie is read,
// and nothing about the caller is stored.

export const dynamic = "force-dynamic";

const LARGEST = 1_500_000;
const answer = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
// 22023 is our own "no such change", 22007 and 22008 a date that is none.
const failed = (error: { code?: string }) => (/^22/.test(error.code ?? "") ? answer({ error: "INVALID" }, 400) : answer({ error: "UNAVAILABLE" }, 503));

export async function POST(request: Request) {
  const text = await request.text().catch(() => "");
  if (text.length > LARGEST) return answer({ error: "INVALID" }, 413);
  let body: Record<string, unknown> | null = null;
  try { body = JSON.parse(text); } catch { /* answered below */ }
  if (!body || typeof body !== "object") return answer({ error: "INVALID" }, 400);
  const client = sharedClient();
  if (!client) return answer({ error: "UNAVAILABLE" }, 503);

  if (body.action === "make") {
    const title = cleanText(body.title, SHARED_LIMITS.title);
    const items = sentChanges(body.items);
    if (!title || !items) return answer({ error: "INVALID" }, 400);
    const { data, error } = await client.rpc("create_shared_list", {
      p_title: title,
      p_items: items,
      p_source: listSource(title, typeof body.via === "string" && SHARED_VIAS.includes(body.via) ? body.via : "web"),
      p_lang: isListLanguage(body.lang) ? body.lang : "en",
    });
    if (error) return failed(error);
    return isSharedCode(data) ? answer({ code: data, title }) : answer({ error: "BUSY" }, 429);
  }

  if (!isSharedCode(body.code)) return answer({ error: "INVALID" }, 400);

  if (body.action === "look") {
    const list = await readSharedList(body.code);
    if (list === "unavailable") return answer({ error: "UNAVAILABLE" }, 503);
    return list ? answer({ list }) : answer({ error: "NOT_FOUND" }, 404);
  }

  if (body.action === "change") {
    const changes = sentChanges(body.changes);
    if (!changes?.length) return answer({ error: "INVALID" }, 400);
    const { data, error } = await client.rpc("change_shared_list", { p_code: body.code, p_changes: changes });
    if (error) return failed(error);
    if (!data) return answer({ error: "NOT_FOUND" }, 404);
    const list = parseSharedList(data);
    return list ? answer({ list }) : answer({ error: (data as { error?: string }).error ?? "UNAVAILABLE" }, 400);
  }

  // A copy nobody can change, made of a list; and a list of one's own, made of such a copy.
  if (body.action === "copy" || body.action === "take") {
    const { data, error } = body.action === "copy"
      ? await client.rpc("create_list_copy", { p_code: body.code })
      : await client.rpc("take_list_copy", { p_code: body.code, p_lang: isListLanguage(body.lang) ? body.lang : "en" });
    if (error) return failed(error);
    if (!data) return answer({ error: "NOT_FOUND" }, 404);
    return isSharedCode(data.code) ? answer(data) : answer({ error: data.error ?? "UNAVAILABLE" }, data.error === "BUSY" ? 429 : 400);
  }
  return answer({ error: "INVALID" }, 400);
}
