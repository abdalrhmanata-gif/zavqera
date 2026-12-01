import { createSupabaseServerClient } from "./server";
import { isSupabaseConfigured } from "./config";
import { isDoneToken, parseDonePreview, type DonePreview } from "../done-link.mjs";
import { isPhotoPath } from "../step-photo.mjs";

// "Mark it done" from the email. Everything is decided in the database
// (step_done_link_preview, complete_step_by_link); this file only calls it,
// with whatever session the visitor has, which may be none.

export class DoneLinkError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "DoneLinkError";
    this.status = status;
  }
}

/** A new link for the step's owner, made by the person who gave them the step. Null if none was made. */
export async function createDoneLink(actionId: string): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = await createSupabaseServerClient();
    const result = await supabase.rpc("create_step_done_link", { p_action_id: actionId });
    if (result.error) return null;
    return isDoneToken(result.data) ? result.data : null;
  } catch {
    return null;
  }
}

export async function readDoneLink(token: string): Promise<DonePreview> {
  if (!isDoneToken(token) || !isSupabaseConfigured()) return { state: "invalid" };
  try {
    const supabase = await createSupabaseServerClient();
    const result = await supabase.rpc("step_done_link_preview", { p_token: token });
    if (result.error) return { state: "invalid" };
    return parseDonePreview(result.data);
  } catch {
    return { state: "invalid" };
  }
}

export async function completeByLink(input: { token: string; note: string | null; url: string | null; photoPath: string | null }): Promise<void> {
  if (!isDoneToken(input.token)) throw new DoneLinkError("This link does not work. It may have been copied only in part.", 404);
  if (input.photoPath !== null && !isPhotoPath(input.photoPath)) throw new DoneLinkError("This photo can no longer be added. Choose it again.", 400);
  const supabase = await createSupabaseServerClient();
  const result = await supabase.rpc("complete_step_by_link", {
    p_token: input.token,
    p_evidence_note: input.note,
    p_evidence_url: input.url,
    p_photo_path: input.photoPath,
  });
  if (!result.error) return;
  if (result.error.message === "LINK_NOT_USABLE") throw new DoneLinkError("This link can no longer be used. Open the step in ZAVQERA.", 410);
  if (result.error.message?.startsWith("PHOTO_")) throw new DoneLinkError("The photo could not be added. Choose it again, or mark the step done without it.", 422);
  throw new DoneLinkError("The step could not be marked done. Try again.", 500);
}
