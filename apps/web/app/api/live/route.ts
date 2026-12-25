import { NextResponse } from "next/server";
import { askText } from "../../../lib/ask.mjs";
import { checklistBySlug, checklistMission } from "../../../lib/checklists.mjs";
import { LIST_NAME_MAX, LIST_NOTE_MAX, LIST_TITLE_MAX, LIST_VIAS, isListCode, listLink, listSource, parseLiveList } from "../../../lib/live-list.mjs";
import { parseTypedList, sanitisePlan } from "../../../lib/pasted-plan.mjs";
import { decodePlan } from "../../../lib/pasted-plan-codec.mjs";
import { listClient, readLiveList } from "../../../lib/supabase/live-list";

// The three things that happen to a live list: made, looked at, ticked. No
// cookie is read, and nothing about the caller is stored.

export const dynamic = "force-dynamic";

const answer = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
const failed = (error: { code?: string }) => (error.code === "22023" ? answer({ error: "INVALID" }, 400) : answer({ error: "UNAVAILABLE" }, 503));

/** What the new list holds: typed steps, the plan in a /try link, one of our checklists, or another list's steps. */
async function planOf(body: Record<string, unknown>) {
  if (typeof body.plan === "string") {
    const plan = decodePlan(body.plan);
    return plan && { title: plan.title || askText(body.title, LIST_TITLE_MAX), steps: plan.steps };
  }
  if (isListCode(body.copy)) {
    const list = await readLiveList(body.copy);
    return list === "unavailable" ? list : list && { title: list.title, steps: list.steps };
  }
  if (typeof body.checklist === "string") {
    const checklist = checklistBySlug(body.checklist);
    if (!checklist) return null;
    const { name, actions } = checklistMission(checklist);
    return { title: name, steps: actions };
  }
  const pasted = parseTypedList(body.steps);
  if (pasted?.dropped) return "too long";
  return pasted && sanitisePlan({ title: askText(body.title, LIST_TITLE_MAX) || pasted.title, steps: pasted.steps });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") return answer({ error: "INVALID" }, 400);
  const client = listClient();
  if (!client) return answer({ error: "UNAVAILABLE" }, 503);

  if (body.action === "make") {
    const plan = await planOf(body);
    if (plan === "unavailable") return answer({ error: "UNAVAILABLE" }, 503);
    if (plan === "too long") return answer({ error: "TOO_LONG" }, 400);
    if (!plan?.title) return answer({ error: "INVALID" }, 400);
    const { data, error } = await client.rpc("create_plan_link", {
      p_title: plan.title,
      p_steps: plan.steps,
      p_source: listSource(plan.title, typeof body.via === "string" && LIST_VIAS.includes(body.via) ? body.via : "web"),
    });
    if (error) return failed(error);
    return isListCode(data) ? answer({ code: data, title: plan.title, link: listLink(data) }) : answer({ error: "BUSY" }, 429);
  }

  if (!isListCode(body.code)) return answer({ error: "INVALID" }, 400);

  if (body.action === "look") {
    const list = await readLiveList(body.code);
    if (list === "unavailable") return answer({ error: "UNAVAILABLE" }, 503);
    return list ? answer({ list }) : answer({ error: "NOT_FOUND" }, 404);
  }

  if (body.action === "tick") {
    if (typeof body.step !== "number" || !Number.isInteger(body.step) || typeof body.done !== "boolean") return answer({ error: "INVALID" }, 400);
    const { data, error } = await client.rpc("tick_live_list", {
      p_code: body.code,
      p_step: body.step,
      p_done: body.done,
      p_who: askText(body.who, LIST_NAME_MAX) || null,
      p_note: askText(body.note, LIST_NOTE_MAX) || null,
    });
    if (error) return failed(error);
    if (!data) return answer({ error: "NOT_FOUND" }, 404);
    const list = parseLiveList(data);
    return list ? answer({ list }) : answer({ error: (data as { error?: string }).error ?? "UNAVAILABLE" }, 400);
  }
  return answer({ error: "INVALID" }, 400);
}
