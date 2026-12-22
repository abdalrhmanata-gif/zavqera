"use server";

import { redirect } from "next/navigation";
import { createSupabaseMissionRepository } from "../../../../lib/supabase/mission-repository";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const field = (formData: FormData, name: string) => {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
};

// As in repeat-actions.ts: redirect() throws, so it stays outside try/catch.

/** Put a checklist away, or bring it back. Nothing is deleted. */
export async function archiveMission(formData: FormData) {
  const missionId = field(formData, "missionId");
  const archived = field(formData, "archived") === "true";
  if (!UUID.test(missionId)) redirect("/app");
  let target = `/app/missions/${missionId}?notice=archive-failed#archive`;
  try {
    const done = await (await createSupabaseMissionRepository()).setArchived!(missionId, archived);
    if (done) target = archived ? "/app?notice=archived" : `/app/missions/${missionId}`;
  } catch {
    target = `/app/missions/${missionId}?notice=archive-failed#archive`;
  }
  redirect(target);
}

/** A step marked done by mistake goes back to not started. */
export async function reopenStep(formData: FormData) {
  const missionId = field(formData, "missionId");
  const actionId = field(formData, "actionId");
  const version = Number(field(formData, "version"));
  if (!UUID.test(missionId) || !UUID.test(actionId)) redirect("/app");
  let target = `/app/missions/${missionId}?notice=reopen-failed`;
  try {
    await (await createSupabaseMissionRepository()).reopenAction!({ actionId, expectedVersion: version });
    target = `/app/missions/${missionId}`;
  } catch {
    target = `/app/missions/${missionId}?notice=reopen-failed`;
  }
  redirect(target);
}
