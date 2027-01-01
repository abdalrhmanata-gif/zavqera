import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { createSupabaseServerClient, getAuthenticatedUser } from "./server";
import { isSupabaseConfigured } from "./config";
import type { AssignedStep } from "../step-owners.mjs";
import { WORKSPACE_COOKIE, workspaceCookieValue } from "../team-workspace.mjs";
import { MissionMutationConflictError, MissionMutationRejectedError, type MissionRepository, type NewMission, type NewOutcome, type NewVerification, type UpdateMission } from "../mission-repository";import type { ActionStatus, Mission, MissionAction, MissionActivity, MissionOutcome, MissionVerification, MissionLifecycleStatus } from "../view-models";
import { collapseLifecycleChains, eventDetail, humaniseEventType, parseMissionObjective } from "../mission-content.mjs";

type MissionRow = {
  id: string;
  objective: string;
  status: string;
  version: number;
  updated_at: string;
};

// Literal strings, not concatenations, so supabase-js can still type the rows.
const ACTION_COLUMNS = "id, title, status, version, follow_up_at, evidence_note, evidence_url";

type ActionRow = {
  id: string;
  title: string;
  status: ActionStatus;
  version: number;
  follow_up_at: string | null;
  evidence_note?: string | null;
  evidence_url?: string | null;
};

type VerificationRow = {
  id: string;
  status: "VERIFIED" | "FAILED";
  criteria: Record<string, unknown>;
  evidence: Record<string, unknown>;
  confidence: number | null;
  failure_reason: string | null;
  created_at: string;
};

type OutcomeRow = {
  id: string;
  verification_id: string;
  status: "COMPLETED" | "FAILED";
  result: Record<string, unknown>;
  success_score: number;
  verified: true;
  created_at: string;
};

type EventRow = {
  event_type: string;
  payload: Record<string, unknown>;
  created_at: string;
};

function toVerification(row: VerificationRow): MissionVerification {
  return { id: row.id, status: row.status, criteria: row.criteria, evidence: row.evidence, confidence: row.confidence, failureReason: row.failure_reason, createdAt: row.created_at };
}

function toOutcome(row: OutcomeRow): MissionOutcome {
  return { id: row.id, verificationId: row.verification_id, status: row.status, result: row.result, successScore: row.success_score, verified: true, createdAt: row.created_at };
}

function toActivity(row: EventRow): MissionActivity {
  const payload = row.payload as { from_status?: unknown; to_status?: unknown; has_proof?: unknown } | null;
  const transition = payload && typeof payload.from_status === "string" && typeof payload.to_status === "string"
    ? { fromStatus: payload.from_status, toStatus: payload.to_status }
    : {};
  return {
    label: humaniseEventType(row.event_type),
    detail: eventDetail(row.event_type, row.payload),
    time: row.created_at,
    ...transition,
    ...(row.event_type === "ACTION_STATUS_TRANSITION" && payload?.has_proof === true ? { withProof: true } : {}),
  };
}

function toAction(row: ActionRow): MissionAction {
  return {
    id: row.id,
    title: row.title,
    status: row.status,
    version: row.version,
    followUpAt: row.follow_up_at ?? null,
    evidenceNote: row.evidence_note ?? null,
    evidenceUrl: row.evidence_url ?? null,
  };
}

function toMission(row: MissionRow, actions: ActionRow[] = [], verifications: MissionVerification[] = [], outcomes: MissionOutcome[] = [], activity: MissionActivity[] = []): Mission {
  const status = row.status === "WAITING" || row.status === "NEEDS_USER" ? "WAITING" : row.status === "COMPLETED" ? "COMPLETED" : "ACTIVE";
  const completed = actions.filter((action) => action.status === "COMPLETED").length;
  const live = actions.filter((action) => action.status !== "CANCELLED");
  const { name, intent, criteria } = parseMissionObjective(row.objective);
  return {
    id: row.id,
    version: row.version,
    lifecycleStatus: row.status as MissionLifecycleStatus,
    name,
    intent,
    status,
    // Cancelled steps leave the count instead of counting as done: "0 of 3
    // actions complete" next to "33%" read as a bug, because it was one.
    progress: live.length ? Math.round((completed / live.length) * 100) : status === "COMPLETED" ? 100 : 0,
    actionsTotal: live.length,
    actionsCompleted: completed,
    // The instant, not a formatted string: the server knows neither the
    // reader's language nor their time zone. LocalizedDateTime formats it.
    updated: row.updated_at,
    owner: "You",
    criteria,
    actions: actions.map(toAction),
    activity,
    verifications,
    outcomes,
  };
}

/** What the database's save_plan answers: the new Mission with its steps, or the id of the same plan saved a moment ago. */
export function savedPlan(data: unknown): { existingId: string } | { existingId?: undefined; mission: Mission; targetDate: string | null; dateSaved: boolean } {
  const answer = (data ?? {}) as { existing_id?: string; mission?: MissionRow; actions?: ActionRow[]; target_date?: string | null; date_saved?: boolean };
  if (typeof answer.existing_id === "string") return { existingId: answer.existing_id };
  if (!answer.mission?.id) throw new Error("The plan was not saved.");
  return { mission: toMission(answer.mission, answer.actions ?? []), targetDate: answer.target_date ?? null, dateSaved: answer.date_saved === true };
}

export async function ownedWorkspace(supabase: SupabaseClient): Promise<string> {
  // Workspace creation must go through the database's atomic bootstrap RPC.
  // It creates or repairs the owner's membership and provisions the bounded
  // read-only Research Agent; direct table inserts leave the workspace unusable.
  const result = await supabase.rpc("ensure_owned_workspace");
  if (result.error) throw result.error;
  if (typeof result.data !== "string" || !result.data) {
    throw new Error("Workspace bootstrap did not return a workspace ID.");
  }
  return result.data;
}

/**
 * The workspace chosen on the team page, if the person is still a member of
 * it; otherwise their own. The cookie is a preference, not a permission.
 */
async function currentWorkspace(supabase: SupabaseClient, userId: string) {
  let chosen: string | null = null;
  try {
    chosen = workspaceCookieValue((await cookies()).get(WORKSPACE_COOKIE)?.value);
  } catch {
    chosen = null;
  }
  if (chosen) {
    const membership = await supabase.from("workspace_members").select("workspace_id").eq("workspace_id", chosen).eq("user_id", userId).maybeSingle();
    if (!membership.error && membership.data) return chosen;
  }
  return ownedWorkspace(supabase);
}

async function actionsFor(supabase: SupabaseClient, missionId: string) {
  const result = await supabase
    .from("mission_actions")
    .select(ACTION_COLUMNS)
    .eq("mission_id", missionId)
    .order("position");
  if (result.error) throw result.error;
  return result.data as ActionRow[];
}

async function historyFor(supabase: SupabaseClient, missionId: string) {
  const [verifications, outcomes, events] = await Promise.all([
    supabase.from("mission_verifications").select("id, status, criteria, evidence, confidence, failure_reason, created_at").eq("mission_id", missionId).order("created_at", { ascending: false }),
    supabase.from("mission_outcomes").select("id, verification_id, status, result, success_score, verified, created_at").eq("mission_id", missionId).order("created_at", { ascending: false }),
    supabase.from("mission_events").select("event_type, payload, created_at").eq("mission_id", missionId).order("created_at", { ascending: false }),
  ]);
  if (verifications.error) throw verifications.error;
  if (outcomes.error) throw outcomes.error;
  if (events.error) throw events.error;
  return {
    verifications: (verifications.data as VerificationRow[]).map(toVerification),
    outcomes: (outcomes.data as OutcomeRow[]).map(toOutcome),
    activity: collapseLifecycleChains((events.data as EventRow[]).map(toActivity)),
  };
}

export async function createSupabaseMissionRepository(): Promise<MissionRepository> {
  const supabase = await createSupabaseServerClient();
  const user = await getAuthenticatedUser();
  if (!user) throw new Error("Authentication required.");
  return missionRepositoryFor(supabase, user.id);
}

/**
 * The same repository for a client that already carries the person's
 * identity, such as an assistant connected over MCP with an OAuth token.
 * Every statement still runs as that person, so row level security decides
 * what it may read and change, exactly as for the website.
 */
export async function missionRepositoryFor(supabase: SupabaseClient, userId: string, workspace?: Promise<string>): Promise<MissionRepository> {
  const user = { id: userId };
  const workspaceId = await (workspace ?? currentWorkspace(supabase, user.id));
  const missionSelect = "id, objective, status, version, updated_at";

  async function completeMission(row: MissionRow) {
    const [actions, history] = await Promise.all([actionsFor(supabase, row.id), historyFor(supabase, row.id)]);
    return toMission(row, actions, history.verifications, history.outcomes, history.activity);
  }

  const MUTATION_REJECTIONS: Record<string, string> = {
    INVALID_ACTION_TRANSITION: "That is not a valid next state for this action.",
    FOLLOW_UP_REQUIRES_WAITING: "A follow-up date can only be set while an action is Waiting.",
    FOLLOW_UP_IN_PAST: "Choose a follow-up date that has not already passed.",
    FOLLOW_UP_TOO_DISTANT: "Choose a follow-up date within the next ten years.",
    INVALID_MISSION_TRANSITION: "That is not a valid next state for this mission.",
    // Verification and outcome are only accepted while the mission is being
    // checked. Without these the raw database label reached the user.
    MISSION_NOT_VERIFYING: "Move this mission to checking the evidence before recording verification or an outcome.",
    ALL_ACTIONS_MUST_BE_COMPLETED: "Every required action must be complete or intentionally cancelled before this mission can be recorded as complete.",
    VERIFIED_OUTCOME_REQUIRED: "Commit a passing verified outcome before completing this mission.",
    MISSION_ALREADY_COMPLETED: "This mission is complete. Create a new mission for additional work.",
    VERIFICATION_NOT_VERIFIED: "This outcome needs a verification that passed.",
    INVALID_VERIFICATION_STATUS: "A verification must record either a pass or a failure.",
    INVALID_VERIFICATION_PAYLOAD: "Describe both what you checked and the evidence you saw.",
    INVALID_VERIFICATION_CONFIDENCE: "Confidence must be between 0 and 1.",
    INVALID_OUTCOME_RESULT: "Describe what the outcome actually was.",
    INVALID_OUTCOME_SCORE: "The success score must be between 0 and 1.",
    INVALID_OUTCOME_STATUS: "An outcome must record either completion or failure.",
    ALL_ACTIONS_MUST_BE_RESOLVED: "Finish or cancel every step before recording verification.",
    REOPEN_HAS_PHOTO_PROOF: "This step has a proof photo, so it stays done. Add a new step for what is left.",
    INVALID_STEP_ORDER: "The new order must name steps of this checklist, each one once.",
    PROOF_REQUIRES_COMPLETED_STEP: "Proof can only be added to a step that is done.",
  };

  /** The archived Missions this person can see. Never fatal: unreadable means none. */
  async function archivedIds(): Promise<Set<string>> {
    const result = await supabase.from("mission_archives").select("mission_id");
    if (result.error) return new Set();
    return new Set((result.data as { mission_id: string }[]).map((row) => row.mission_id));
  }

  async function advanceLifecycle(missionId: string, target: "RUNNING" | "VERIFYING") {
    const result = await supabase.rpc("advance_mission_lifecycle", { p_mission_id: missionId, p_target: target });
    if (!result.error) return;
    // Starting a step must not fail because the Mission could not follow; the
    // step itself is already saved. For verification, open steps are the one
    // reason worth stating here; anything else (a Mission that cannot move, a
    // collaborator who is not the owner) is left to create_mission_verification,
    // which gives its own, more specific answer.
    if (target === "VERIFYING" && result.error.message === "ALL_ACTIONS_MUST_BE_RESOLVED") throwMutationError(result.error);
  }

  function throwMutationError(error: { code?: string; message?: string }) {
    if (error.code === "P0001" && error.message === "STALE_VERSION") {
      throw new MissionMutationConflictError();
    }
    const rejection = MUTATION_REJECTIONS[error.message ?? ""];
    if (rejection) throw new MissionMutationRejectedError(rejection);
    // PostgREST reports an unknown function signature as PGRST202. That means
    // the W18 migration has not been applied to this project yet, which is an
    // operator problem, not a user error. Never silently drop the follow-up.
    if (error.code === "PGRST202") {
      throw new MissionMutationRejectedError(
        "Follow-up dates are not available on this environment yet. The pending database migration must be applied first.",
      );
    }
    throw error;
  }

  return {
    async listMissions(options = {}) {
      const [result, away] = await Promise.all([
        // The steps come with their missions in one read. A second read for
        // them doubled the wait on a database an ocean away.
        supabase.from("missions")
          .select(`${missionSelect}, mission_actions!mission_actions_mission_id_fkey(${ACTION_COLUMNS})`)
          .eq("workspace_id", workspaceId)
          .order("updated_at", { ascending: false })
          .order("position", { referencedTable: "mission_actions" }),
        archivedIds(),
      ]);
      if (result.error) throw result.error;
      return (result.data as unknown as (MissionRow & { mission_actions: ActionRow[] })[])
        .filter((row) => away.has(row.id) === Boolean(options.archived))
        .map((row) => toMission(row, row.mission_actions ?? []));
    },
    async getMission(id) {
      // Asked for together: each read crosses to the database on its own, and
      // row level security decides about each of them.
      const [result, rest] = await Promise.all([
        supabase.from("missions").select(missionSelect).eq("id", id).eq("workspace_id", workspaceId).maybeSingle(),
        Promise.all([actionsFor(supabase, id), historyFor(supabase, id)]).then((value) => ({ value }), (error: unknown) => ({ error })),
      ]);
      if (result.error) throw result.error;
      if (!result.data) return null;
      if ("error" in rest) throw rest.error;
      const [actions, history] = rest.value;
      return toMission(result.data as MissionRow, actions, history.verifications, history.outcomes, history.activity);
    },
    // A saved plan is created by a press the browser may repeat: a reload of
    // the page that saves it, the confirmation link opened twice. The same
    // objective saved by the same person minutes ago is that press again,
    // not a second mission.
    async findRecentMission(objective: string, withinMinutes: number) {
      const since = new Date(Date.now() - withinMinutes * 60_000).toISOString();
      const result = await supabase
        .from("missions")
        .select("id")
        .eq("workspace_id", workspaceId)
        .eq("owner_id", user.id)
        .eq("objective", objective)
        .gte("created_at", since)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (result.error) throw result.error;
      return (result.data as { id: string } | null)?.id ?? null;
    },
    async createMission(input: NewMission) {
      const result = await supabase.from("missions").insert({ workspace_id: workspaceId, owner_id: user.id, objective: input.objective, status: "DRAFT" }).select(missionSelect).single();
      if (result.error) throw result.error;
      const actionTitles = (input.actions ?? []).map((title) => title.trim()).filter(Boolean);
      if (actionTitles.length) {
        const actions = await supabase.from("mission_actions").insert(actionTitles.map((title, position) => ({
          mission_id: result.data.id,
          title,
          position,
          status: "PENDING",
        })));
        if (actions.error) {
          await supabase.from("missions").delete().eq("id", result.data.id).eq("workspace_id", workspaceId);
          throw actions.error;
        }
      }
      return toMission(result.data as MissionRow, actionTitles.map((title, id) => ({ id: `new-${id}`, title, status: "PENDING", version: 1, follow_up_at: null, evidence_note: null, evidence_url: null })));
    },
    async updateMission(id: string, input: UpdateMission) {
      if (input.objective !== undefined && input.status !== undefined) {
        throw new Error("Only one mission mutation may be submitted at a time.");
      }
      const result = input.status !== undefined
        ? await supabase.rpc("transition_mission", {
            p_mission_id: id,
            p_to_status: input.status,
            p_expected_version: input.expectedVersion,
          })
        : await supabase.rpc("update_mission_details", {
            p_mission_id: id,
            p_objective: input.objective,
            p_expected_version: input.expectedVersion,
          });
      if (result.error) throwMutationError(result.error);
      return completeMission(result.data as MissionRow);
    },
    async deleteMission(id: string) {
      const result = await supabase.from("missions").delete().eq("id", id).eq("workspace_id", workspaceId);
      if (result.error) throw result.error;
    },
    async addAction(input) {
      // The mission is re-read through the workspace-scoped boundary first, so
      // an action can never be attached to a mission the session does not own.
      const mission = await supabase.from("missions").select("id").eq("id", input.missionId).eq("workspace_id", workspaceId).maybeSingle();
      if (mission.error) throw mission.error;
      if (!mission.data) throw new MissionMutationRejectedError("That mission is no longer available.");
      const last = await supabase.from("mission_actions").select("position").eq("mission_id", input.missionId).order("position", { ascending: false }).limit(1).maybeSingle();
      if (last.error) throw last.error;
      const position = (last.data?.position ?? -1) + 1;
      const result = await supabase
        .from("mission_actions")
        .insert({ mission_id: input.missionId, title: input.title, position, status: "PENDING" })
        .select(ACTION_COLUMNS)
        .single();
      if (result.error) throwMutationError(result.error);
      return toAction(result.data as ActionRow);
    },
    async addActions(input) {
      // A whole plan in one insert: one round trip instead of one per step,
      // and either every step lands or none does.
      const mission = await supabase.from("missions").select("id").eq("id", input.missionId).eq("workspace_id", workspaceId).maybeSingle();
      if (mission.error) throw mission.error;
      if (!mission.data) throw new MissionMutationRejectedError("That mission is no longer available.");
      const last = await supabase.from("mission_actions").select("position").eq("mission_id", input.missionId).order("position", { ascending: false }).limit(1).maybeSingle();
      if (last.error) throw last.error;
      const start = (last.data?.position ?? -1) + 1;
      const result = await supabase
        .from("mission_actions")
        .insert(input.titles.map((title, index) => ({ mission_id: input.missionId, title, position: start + index, status: "PENDING" })))
        // No .order("position") here: PostgREST orders the returned rows by
        // the selected columns only, and position is not among them, so the
        // whole insert failed with "column mission_actions.position does not
        // exist" (24 Nov). The page reads the steps back in position order.
        .select(ACTION_COLUMNS);
      if (result.error) throwMutationError(result.error);
      return (result.data as ActionRow[]).map(toAction);
    },
    async updateAction(input) {
      // The two follow-up parameters are only sent when the caller is actually
      // changing a follow-up date. A plain status change therefore keeps using
      // the exact pre-W18 three-argument call and cannot be affected by it.
      const args: Record<string, unknown> = {
        p_action_id: input.actionId,
        p_to_status: input.status,
        p_expected_version: input.expectedVersion,
      };
      if (input.setFollowUp) {
        args.p_follow_up_at = input.followUpAt ?? null;
        args.p_set_follow_up = true;
      }
      const result = await supabase.rpc("transition_mission_action", args);
      if (result.error) throwMutationError(result.error);
      if (input.status === "RUNNING" && input.missionId) await advanceLifecycle(input.missionId, "RUNNING");
      return toAction(result.data as ActionRow);
    },
    async completeAction(input) {
      // One call: the step becomes Complete from any open state, the optional
      // proof is stored with it, and the Mission moves to In progress if it
      // was still a draft. All of it happens in one database transaction.
      const result = await supabase.rpc("complete_mission_action", {
        p_action_id: input.actionId,
        p_expected_version: input.expectedVersion,
        p_evidence_note: input.evidenceNote ?? null,
        p_evidence_url: input.evidenceUrl ?? null,
      });
      if (result.error) throwMutationError(result.error);
      return toAction(result.data as ActionRow);
    },
    async setActionProof(input) {
      const result = await supabase.rpc("set_mission_action_proof", {
        p_action_id: input.actionId,
        p_expected_version: input.expectedVersion,
        p_evidence_note: input.evidenceNote ?? null,
        p_evidence_url: input.evidenceUrl ?? null,
      });
      if (result.error) throwMutationError(result.error);
      return toAction(result.data as ActionRow);
    },
    async removeAction(input) {
      // The database keeps any step whose status ever changed, and lets only
      // the workspace's owner or an admin remove one (row level security
      // answers the others with zero rows).
      const result = await supabase.from("mission_actions").delete().eq("id", input.actionId).eq("mission_id", input.missionId).select("id");
      if (result.error) {
        if (result.error.message === "ACTION_DELETE_FORBIDDEN_HISTORY") return "history";
        throw result.error;
      }
      return result.data.length ? "removed" : "refused";
    },
    async reopenAction(input) {
      const result = await supabase.rpc("reopen_mission_action", { p_action_id: input.actionId, p_expected_version: input.expectedVersion });
      if (result.error) throwMutationError(result.error);
      return toAction(result.data as ActionRow);
    },
    async reorderActions(input) {
      const result = await supabase.rpc("reorder_mission_actions", { p_mission_id: input.missionId, p_action_ids: input.actionIds });
      if (result.error) throwMutationError(result.error);
    },
    async isArchived(id: string) {
      return (await archivedIds()).has(id);
    },
    async setArchived(id: string, archived: boolean) {
      if (!archived) {
        const restored = await supabase.from("mission_archives").delete().eq("mission_id", id);
        if (restored.error) throw restored.error;
        return !(await archivedIds()).has(id);
      }
      const saved = await supabase.from("mission_archives").upsert({ mission_id: id }, { onConflict: "mission_id", ignoreDuplicates: true });
      // Row level security refuses a viewer or a stranger.
      if (saved.error) {
        if (saved.error.code === "42501") return false;
        throw saved.error;
      }
      // Work that was put away should stop reminding the person who did it.
      await supabase.from("calendar_missions").delete().eq("mission_id", id);
      return true;
    },
    async recordVerification(input: NewVerification) {
      // Recording verification is the user saying "the work is done, check
      // it". The Mission is walked to Checking first instead of asking the
      // user to press Planning, Ready, Running and Checking one by one.
      await advanceLifecycle(input.missionId, "VERIFYING");
      const result = await supabase.rpc("create_mission_verification", {
        p_mission_id: input.missionId,
        p_status: input.status,
        p_criteria: input.criteria,
        p_evidence: input.evidence,
        p_confidence: input.confidence ?? null,
        p_failure_reason: input.failureReason ?? null,
      });
      if (result.error) throwMutationError(result.error);
      return toVerification(result.data as VerificationRow);
    },
    async commitOutcome(input: NewOutcome) {
      // Same as verification: a mission paused after its steps were done can
      // still record its outcome without being moved by hand first.
      await advanceLifecycle(input.missionId, "VERIFYING");
      const result = await supabase.rpc("commit_verified_mission_outcome", {
        p_mission_id: input.missionId,
        p_verification_id: input.verificationId,
        p_result: input.result,
        p_success_score: input.successScore ?? 1,
        p_status: input.status ?? "COMPLETED",
      });
      if (result.error) throwMutationError(result.error);
      return toOutcome(result.data as OutcomeRow);
    },
  };
}

/**
 * Open steps the reader owns, in every workspace they can see; [] if
 * unavailable. A function of its own, not a repository method: the
 * repository is what assistants connected over MCP read, and owners are not
 * part of what they see.
 */
export async function readStepsAssignedToYou(): Promise<AssignedStep[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const [supabase, user] = await Promise.all([createSupabaseServerClient(), getAuthenticatedUser()]);
    if (!user) return [];
    const [found, away] = await Promise.all([supabase
      .from("mission_actions")
      .select("id, title, status, mission_id, missions!inner(objective)")
      .eq("assignee_id", user.id)
      .in("status", ["PENDING", "RUNNING", "BLOCKED"])
      .order("updated_at", { ascending: false })
      .limit(20),
    // Steps of an archived checklist are put away with it.
    supabase.from("mission_archives").select("mission_id")]);
    if (found.error) return [];
    const archived = new Set(away.error ? [] : (away.data as { mission_id: string }[]).map((row) => row.mission_id));
    return (found.data as unknown as { id: string; title: string; status: string; mission_id: string; missions: { objective: string | null } | { objective: string | null }[] | null }[])
      .filter((row) => !archived.has(row.mission_id))
      .map((row) => {
        const mission = Array.isArray(row.missions) ? row.missions[0] : row.missions;
        return { actionId: row.id, title: row.title, status: row.status, missionId: row.mission_id, missionName: mission?.objective ? parseMissionObjective(mission.objective).name : "" };
      });
  } catch {
    return [];
  }
}

/**
 * The workspace a Mission belongs to, when the reader can see it (row level
 * security decides), or null. Used to open a Mission from a link or an email
 * whatever workspace the app is showing.
 */
export async function readMissionWorkspaceId(missionId: string): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = await createSupabaseServerClient();
    const found = await supabase.from("missions").select("workspace_id").eq("id", missionId).maybeSingle();
    if (found.error || !found.data) return null;
    return (found.data as { workspace_id: string }).workspace_id;
  } catch {
    return null;
  }
}

/**
 * Proof photo paths for a Mission's steps, read apart from the steps so that
 * what assistants connected over MCP see does not change. Row level security
 * decides; an empty map if they cannot be read.
 */
export async function readStepPhotoPaths(missionId: string): Promise<Map<string, string>> {
  const paths = new Map<string, string>();
  if (!isSupabaseConfigured()) return paths;
  try {
    const supabase = await createSupabaseServerClient();
    const found = await supabase.from("mission_actions").select("id, evidence_photo_path").eq("mission_id", missionId).not("evidence_photo_path", "is", null);
    if (found.error) return paths;
    for (const row of (found.data ?? []) as { id: string; evidence_photo_path: string | null }[]) {
      if (row.evidence_photo_path) paths.set(row.id, row.evidence_photo_path);
    }
    return paths;
  } catch {
    return paths;
  }
}
