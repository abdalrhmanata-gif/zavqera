import type { McpAsks } from "./ask-tools.mjs";
import type { McpSharedLists } from "./list-tools.mjs";
import type { McpToolResult } from "./protocol.mjs";
import type { Mission, MissionAction } from "../view-models";
import type { DueDate } from "../plan-dates.mjs";

export type McpMissionDates = { targetDate: string | null; dueDates: Record<string, DueDate> };
export type McpTemplate = { id: string; title: string; description: string; intent: string; criteria: string[]; actions: string[] };
export type McpStepChange = { actionId: string; expectedVersion: number; evidenceNote?: string | null; evidenceUrl?: string | null; missionId: string };

export type McpSavedPlan = { existingId: string } | { existingId?: undefined; mission: Mission; targetDate: string | null; dateSaved: boolean };

export type McpPlanLink = { url: string; expiresInDays: number | null };

/** Everything the tools need from the person's workspace. Every call runs with their own token. */
export type McpApi = {
  templates: McpTemplate[];
  listMissions(options?: { archived?: boolean }): Promise<Mission[]>;
  getMission(id: string): Promise<Mission | null>;
  datesFor(missionIds: string[]): Promise<Record<string, McpMissionDates>>;
  /** Saves a plan, or names the same plan saved within the last `recentMinutes`. */
  savePlan(input: { objective: string; steps: string[]; targetDate: string | null; recentMinutes: number }): Promise<McpSavedPlan>;
  addSteps(missionId: string, titles: string[]): Promise<MissionAction[]>;
  completeStep(input: McpStepChange): Promise<unknown>;
  setStepProof(input: McpStepChange): Promise<unknown>;
  updateStepStatus(input: { actionId: string; status: string; expectedVersion: number; missionId: string }): Promise<unknown>;
  setTargetDate(missionId: string, date: string | null): Promise<void>;
  setStepDates(missionId: string, changes: { actionId: string; dueOn: string | null; basis: "law" | null }[]): Promise<void>;
  shareMission(mission: Mission): Promise<string | null>;
  stopSharing(missionId: string): Promise<boolean>;
  updateObjective(input: { missionId: string; objective: string; expectedVersion: number }): Promise<unknown>;
  reopenStep(input: { actionId: string; expectedVersion: number }): Promise<unknown>;
  reorderSteps(missionId: string, stepIds: string[]): Promise<void>;
  /** False when this person may not. */
  setArchived(missionId: string, archived: boolean): Promise<boolean>;
  removeStep(missionId: string, actionId: string): Promise<"removed" | "history" | "refused">;
  createPlanLink(plan: { title: string; steps: string[] }): Promise<McpPlanLink | null>;
  lists: McpSharedLists;
  asks: McpAsks;
};
/** What the tools in PUBLIC_TOOLS need: nothing that belongs to a person. */
export type McpPublicApi = Pick<McpApi, "templates" | "createPlanLink" | "lists" | "asks">;
export type McpToolContext = { api: McpApi; origin: string; today: string };

export declare const TOOL_SCOPES: readonly string[];
export declare const PUBLIC_TOOLS: readonly string[];
export declare function needsAccount(payload: unknown): boolean;
export declare function callsTool(payload: unknown): boolean;
export declare function signedInToolDescriptors(): ReturnType<typeof toolDescriptors>;
export declare const BOUNDS: Readonly<Record<string, number>>;
export declare const TOOLS: { name: string; title: string; description: string; inputSchema: Record<string, unknown>; annotations: Record<string, unknown> }[];
export declare function toolDescriptors(): Record<string, unknown>[];
export declare function callTool(name: string, args: Record<string, unknown>, context: McpToolContext): Promise<McpToolResult | null>;
export declare class InvalidInput extends Error {}
