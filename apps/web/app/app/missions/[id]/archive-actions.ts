"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseMissionRepository } from "../../../../lib/supabase/mission-repository";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const field = (formData: FormData, name: string) => {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
};

// As in repeat-actions.ts: redirect() throws, so it stays outside try/catch.
//
// When the person stays on the checklist, the page is refreshed in place. A
// redirect to the address they are already on left the button on "Saving…"
// although the change was saved (seen live, 22 Dec 2026).
const failed = (missionId: string, notice: string, hash = "") => `/app/missions/${missionId}?notice=${notice}&at=${Date.now()}${hash}`;

/** Put a checklist away, or bring it back. Nothing is deleted. */
export async function archiveMission(formData: FormData) {
  const missionId = field(formData, "missionId");
  const archived = field(formData, "archived") === "true";
  if (!UUID.test(missionId)) redirect("/app");
  let done = false;
  try {
    done = await (await createSupabaseMissionRepository()).setArchived!(missionId, archived);
  } catch {
    done = false;
  }
  if (!done) redirect(failed(missionId, "archive-failed", "#archive"));
  if (archived) redirect("/app?notice=archived");
  revalidatePath(`/app/missions/${missionId}`);
}

/** A step marked done by mistake goes back to not started. */
export async function reopenStep(formData: FormData) {
  const missionId = field(formData, "missionId");
  const actionId = field(formData, "actionId");
  const version = Number(field(formData, "version"));
  if (!UUID.test(missionId) || !UUID.test(actionId)) redirect("/app");
  let done = false;
  try {
    await (await createSupabaseMissionRepository()).reopenAction!({ actionId, expectedVersion: version });
    done = true;
  } catch {
    done = false;
  }
  if (!done) redirect(failed(missionId, "reopen-failed"));
  revalidatePath(`/app/missions/${missionId}`);
}
