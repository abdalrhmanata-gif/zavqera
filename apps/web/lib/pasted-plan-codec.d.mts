import type { PastedPlan } from "./pasted-plan.mjs";
export declare const PLAN_CODE_MAX_LENGTH: number;
export declare function encodePlan(plan: { title: string; steps: string[] }): string | null;
export declare function decodePlan(code: unknown): PastedPlan | null;
