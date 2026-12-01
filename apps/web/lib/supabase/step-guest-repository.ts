import { createSupabaseServerClient } from "./server";
import { isSupabaseConfigured } from "./config";
import { guestRefusal } from "../proof-report.mjs";
import { isDoneToken } from "../done-link.mjs";

// Steps given to someone outside the team (a cleaner, a contractor). They get
// the "Mark it done" email and finish the step without an account. The
// database checks the caller, the step and the daily limit.

export class StepGuestError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "StepGuestError";
    this.status = status;
  }
}

export type StepGuest = { email: string; name: string | null; done: boolean };

export async function setStepGuest(input: { actionId: string; email: string; name: string | null }) {
  const supabase = await createSupabaseServerClient();
  const result = await supabase.rpc("set_step_guest", { p_action_id: input.actionId, p_email: input.email, p_name: input.name });
  if (result.error) {
    const message = `${result.error.message ?? ""} ${result.error.code ?? ""}`;
    throw new StepGuestError(guestRefusal(message), message.includes("42501") ? 403 : message.includes("GUEST_") ? 422 : 500);
  }
  const row = result.data as { token?: unknown; title?: unknown; objective?: unknown; email?: unknown; name?: unknown };
  if (!isDoneToken(row?.token)) throw new StepGuestError(guestRefusal(""), 500);
  return {
    token: row.token,
    title: typeof row.title === "string" ? row.title : "",
    objective: typeof row.objective === "string" ? row.objective : "",
    email: typeof row.email === "string" ? row.email : input.email,
    name: typeof row.name === "string" ? row.name : null,
  };
}

export async function clearStepGuest(actionId: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const result = await supabase.rpc("clear_step_guest", { p_action_id: actionId });
  if (result.error) throw new StepGuestError(guestRefusal(`${result.error.message} ${result.error.code}`), result.error.code === "42501" ? 403 : 500);
}

/** Guests on a Mission's steps, by step id. Empty when unknown: the page shows no guests. */
export async function readStepGuests(missionId: string): Promise<Record<string, StepGuest>> {
  if (!isSupabaseConfigured()) return {};
  try {
    const supabase = await createSupabaseServerClient();
    const result = await supabase.rpc("mission_step_guests", { p_mission_id: missionId });
    if (result.error || !result.data || typeof result.data !== "object") return {};
    const guests: Record<string, StepGuest> = {};
    for (const [id, value] of Object.entries(result.data as Record<string, { email?: unknown; name?: unknown; done?: unknown }>)) {
      if (typeof value?.email === "string") guests[id] = { email: value.email, name: typeof value.name === "string" ? value.name : null, done: value.done === true };
    }
    return guests;
  } catch {
    return {};
  }
}
