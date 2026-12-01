import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "../../../lib/supabase/config";
import { createSupabaseMissionRepository, readStepsAssignedToYou } from "../../../lib/supabase/mission-repository";
import { localMockMissionRepository } from "../../../lib/local-mock-repository";
import { readDueDatesUntil } from "../../../lib/supabase/plan-dates-repository";
import { dueHorizon, dueSoonSteps, utcToday } from "../../../lib/due-soon.mjs";

export const dynamic = "force-dynamic";

// A signed-out caller is an ordinary state here, not a failure. This route is
// outside the middleware matcher, so the bell's poll reaches it even with no
// session; returning 503 for that filled the logs with errors and told the
// client nothing. An empty count is the honest answer.
const EMPTY = { count: 0 };
const NO_STORE = { headers: { "Cache-Control": "no-store" } };

export async function GET() {
  try {
    const repository = isSupabaseConfigured()
      ? await createSupabaseMissionRepository()
      : localMockMissionRepository;
    // Steps someone gave you are read beside the missions, in any workspace.
    const today = utcToday();
    // Due dates are read at the same time as the rest.
    const due = isSupabaseConfigured() ? readDueDatesUntil(dueHorizon(today)) : Promise.resolve([]);
    const [missions, assigned] = await Promise.all([repository.listMissions(), readStepsAssignedToYou()]);
    const dueDates = await due;
    const now = Date.now();
    const followUpWindow = now + 7 * 24 * 60 * 60 * 1000;
    const followUpSteps = new Set(missions.flatMap((mission) => mission.actions.filter((action) => {
      if (!action.followUpAt || action.status === "COMPLETED" || action.status === "CANCELLED") return false;
      const dueAt = Date.parse(action.followUpAt);
      return Number.isFinite(dueAt) && dueAt <= followUpWindow;
    }).map((action) => action.id)));
    // A step due within a week (or late) counts too, once, whatever else
    // also makes it count.
    const counted = new Set(followUpSteps);
    for (const step of dueSoonSteps({ missions, dueDates, today })) counted.add(step.id);
    const followUps = counted.size;
    const yours = assigned.filter((step) => !counted.has(step.actionId)).length;
    const waiting = missions.filter((mission) => mission.status === "WAITING").length;
    // A mission that states an outcome and holds no work is the easiest thing
    // to lose track of, and it was the one thing the badge never counted.
    const unplanned = missions.filter((mission) =>
      mission.status !== "COMPLETED"
      && mission.actions.filter((action) => action.status !== "CANCELLED").length === 0).length;
    return NextResponse.json({ count: waiting + followUps + unplanned + yours }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (/auth|session|jwt|not authenticated|unauthor/i.test(message)) {
      return NextResponse.json(EMPTY, NO_STORE);
    }
    return NextResponse.json({ error: "Notifications are temporarily unavailable." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
