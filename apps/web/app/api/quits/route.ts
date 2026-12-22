import { NextResponse } from "next/server";
import { quitsClient, readQuitRoom } from "../../../lib/supabase/quits";
import { GOAL_MAX, NAME_MAX, QUIT_KINDS, isDay, isRoomCode, isSecret } from "../../../lib/who-quits-first.mjs";

// The four things a player does in "Who quits first?": join, tap, leave, look.
// No cookie is read, and nothing about the caller is stored.

export const dynamic = "force-dynamic";

const answer = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
const text = (value: unknown, max: number) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "");

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return answer({ error: "INVALID" }, 400);
  const client = quitsClient();
  if (!client) return answer({ error: "UNAVAILABLE" }, 503);

  if (body.action === "look") {
    if (!isRoomCode(body.code)) return answer({ error: "INVALID" }, 400);
    const room = await readQuitRoom(body.code);
    if (room === "unavailable") return answer({ error: "UNAVAILABLE" }, 503);
    return room ? answer({ room }) : answer({ error: "NOT_FOUND" }, 404);
  }

  if (body.action === "join") {
    const world = body.kind !== undefined && body.kind !== null;
    const name = text(body.name, NAME_MAX);
    const goal = text(body.goal, GOAL_MAX);
    if (!isDay(body.day)) return answer({ error: "INVALID" }, 400);
    if (world ? !(Number.isInteger(body.kind) && (body.kind as number) >= 0 && (body.kind as number) < QUIT_KINDS.length) : !name || !goal) return answer({ error: "INVALID" }, 400);
    if (!world && body.code != null && !isRoomCode(body.code)) return answer({ error: "INVALID" }, 400);
    const { data, error } = await client.rpc("quit_join", {
      p_code: world ? null : body.code ?? null,
      p_name: world ? null : name,
      p_goal: world ? null : goal,
      p_kind: world ? body.kind : null,
      p_day: body.day,
    });
    if (error) return answer({ error: error.code === "22023" ? "INVALID" : "UNAVAILABLE" }, error.code === "22023" ? 400 : 503);
    if (!data) return answer({ error: "BUSY" }, 429);
    return answer(data, (data as { error?: string }).error ? 409 : 200);
  }

  if (!isRoomCode(body.code) || !isSecret(body.secret)) return answer({ error: "INVALID" }, 400);
  if (body.action === "tap") {
    if (!isDay(body.day)) return answer({ error: "INVALID" }, 400);
    const { data, error } = await client.rpc("quit_tap", { p_code: body.code, p_secret: body.secret, p_day: body.day });
    if (error) return answer({ error: "UNAVAILABLE" }, 503);
    return answer({ result: data });
  }
  if (body.action === "leave") {
    const { data, error } = await client.rpc("quit_leave", { p_code: body.code, p_secret: body.secret });
    if (error) return answer({ error: "UNAVAILABLE" }, 503);
    return answer({ left: data === true });
  }
  return answer({ error: "INVALID" }, 400);
}
