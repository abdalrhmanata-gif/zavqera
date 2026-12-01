import { createSupabaseServerClient } from "./server";
import { isSupabaseConfigured } from "./config";
import { PHOTO_MAX_BYTES, isPhotoPath, looksLikeJpeg, photoRefusal } from "../step-photo.mjs";
import type { MissionAction } from "../view-models";
import { readStepPhotoPaths } from "./mission-repository";

// Photos as proof on a step. The database hands out an upload slot to
// someone who may finish the step (signed in, or holding the step's link);
// the file then goes into storage with the caller's own rights, and storage
// accepts it only into that slot. Reading needs read access to the Mission,
// and the page gets a signed URL that stops working after an hour.

const BUCKET = "step-proof";
const SIGNED_URL_SECONDS = 60 * 60;

export class StepPhotoError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "StepPhotoError";
    this.status = status;
  }
}

function refused(error: { code?: string; message?: string } | null): never {
  if (error?.code === "P0001" && error.message === "STALE_VERSION") throw new StepPhotoError("This step changed elsewhere. Refresh and try again.", 409);
  if (error?.code === "42501") throw new StepPhotoError("You cannot add a photo to this step.", 403);
  throw new StepPhotoError(photoRefusal(error?.message), 422);
}

/** Checks the file, asks for a slot and stores the photo there. Returns its path. */
export async function uploadStepPhoto(slot: { rpc: "create_step_photo_slot"; actionId: string } | { rpc: "create_step_photo_slot_by_link"; token: string }, file: Blob): Promise<string> {
  if (file.size === 0) throw new StepPhotoError("Choose a photo first.", 400);
  if (file.size > PHOTO_MAX_BYTES) throw new StepPhotoError("The photo is too large. Choose one under 5 MB.", 413);
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!looksLikeJpeg(bytes)) throw new StepPhotoError("Send the photo as a JPEG.", 415);
  const supabase = await createSupabaseServerClient();
  const created = slot.rpc === "create_step_photo_slot"
    ? await supabase.rpc("create_step_photo_slot", { p_action_id: slot.actionId })
    : await supabase.rpc("create_step_photo_slot_by_link", { p_token: slot.token });
  if (created.error) refused(created.error);
  const path = created.data as unknown;
  if (!isPhotoPath(path)) throw new StepPhotoError(photoRefusal(""), 500);
  const stored = await supabase.storage.from(BUCKET).upload(path, bytes, { contentType: "image/jpeg", upsert: false, cacheControl: "3600" });
  if (stored.error) throw new StepPhotoError(photoRefusal("PHOTO_NOT_UPLOADED"), 502);
  return path;
}

/** Puts an uploaded photo on a step that is done. */
export async function setStepPhoto(input: { actionId: string; expectedVersion: number; path: string }): Promise<{ version: number; evidencePhotoPath: string }> {
  if (!isPhotoPath(input.path)) throw new StepPhotoError(photoRefusal("PHOTO_NOT_ACCEPTED"), 400);
  const supabase = await createSupabaseServerClient();
  const result = await supabase.rpc("set_step_photo", { p_action_id: input.actionId, p_expected_version: input.expectedVersion, p_path: input.path });
  if (result.error) refused(result.error);
  const row = result.data as { version: number; evidence_photo_path: string };
  return { version: row.version, evidencePhotoPath: row.evidence_photo_path };
}

/** The same steps, each photo with a link that works for an hour. Never fails the page. */
export async function withPhotoLinks(missionId: string, steps: MissionAction[]): Promise<MissionAction[]> {
  if (!isSupabaseConfigured() || !steps.some((step) => step.status === "COMPLETED")) return steps;
  const found = await readStepPhotoPaths(missionId);
  const actions = steps.map((step) => found.has(step.id) ? { ...step, evidencePhotoPath: found.get(step.id) } : step);
  const paths = actions.map((action) => action.evidencePhotoPath).filter(isPhotoPath);
  if (!paths.length) return actions;
  try {
    const supabase = await createSupabaseServerClient();
    const signed = await supabase.storage.from(BUCKET).createSignedUrls(paths, SIGNED_URL_SECONDS);
    if (signed.error || !signed.data) return actions;
    const byPath = new Map(signed.data.filter((row) => row.signedUrl && row.path).map((row) => [row.path as string, row.signedUrl]));
    return actions.map((action) => action.evidencePhotoPath && byPath.has(action.evidencePhotoPath)
      ? { ...action, evidencePhotoUrl: byPath.get(action.evidencePhotoPath) }
      : action);
  } catch {
    return actions;
  }
}
