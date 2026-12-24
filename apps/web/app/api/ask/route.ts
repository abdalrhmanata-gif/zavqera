import { NextResponse } from "next/server";
import { ASKER_MAX, ASK_VIAS, NOTE_MAX, PROOF_MAX, WHAT_MAX, askLink, askText, isAskCode, isAskDay, isAskSecret } from "../../../lib/ask.mjs";
import { askClient, readAsk } from "../../../lib/supabase/ask";

// The four things that happen to a request: made, looked at, answered,
// deleted. No cookie is read, and nothing about the caller is stored. The
// Google Workspace add-on (apps/ask-addon) calls the same address.

export const dynamic = "force-dynamic";

const answer = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
const failed = (error: { code?: string }) => (error.code === "22023" ? answer({ error: "INVALID" }, 400) : answer({ error: "UNAVAILABLE" }, 503));

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") return answer({ error: "INVALID" }, 400);
  const client = askClient();
  if (!client) return answer({ error: "UNAVAILABLE" }, 503);

  if (body.action === "make") {
    const asker = askText(body.asker, ASKER_MAX);
    const what = askText(body.what, WHAT_MAX);
    const due = body.due === undefined || body.due === null || body.due === "" ? null : body.due;
    if (!asker || !what || (due !== null && !isAskDay(due))) return answer({ error: "INVALID" }, 400);
    const { data, error } = await client.rpc("ask_create", {
      p_asker: asker,
      p_what: what,
      p_proof: askText(body.proof, PROOF_MAX) || null,
      p_due: due,
      p_via: typeof body.via === "string" && ASK_VIAS.includes(body.via) ? body.via : "web",
    });
    if (error) return failed(error);
    if (!data) return answer({ error: "BUSY" }, 429);
    const made = data as { code?: string; secret?: string; error?: string };
    if (made.error || !made.code) return answer({ error: made.error ?? "UNAVAILABLE" }, 400);
    return answer({ code: made.code, secret: made.secret, link: askLink(made.code) });
  }

  if (!isAskCode(body.code)) return answer({ error: "INVALID" }, 400);

  if (body.action === "look") {
    const ask = await readAsk(body.code);
    if (ask === "unavailable") return answer({ error: "UNAVAILABLE" }, 503);
    return ask ? answer({ ask }) : answer({ error: "NOT_FOUND" }, 404);
  }

  if (body.action === "answer") {
    const { data, error } = await client.rpc("ask_answer", { p_code: body.code, p_state: body.state, p_note: askText(body.note, NOTE_MAX) || null });
    if (error) return failed(error);
    return data === "OK" ? answer({ result: "OK" }) : answer({ error: data }, data === "NOT_FOUND" ? 404 : 409);
  }

  if (body.action === "delete") {
    if (!isAskSecret(body.secret)) return answer({ error: "INVALID" }, 400);
    const { data, error } = await client.rpc("ask_delete", { p_code: body.code, p_secret: body.secret });
    if (error) return failed(error);
    return answer({ deleted: data === true });
  }
  return answer({ error: "INVALID" }, 400);
}
