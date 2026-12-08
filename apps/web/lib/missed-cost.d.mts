export type MissedCostInput = { tasks?: number; missedPercent?: number; minutesToFix?: number; hourlyCost?: number; extraCost?: number };
export type MissedCostResult = { missed: number; hours: number; reworkCost: number; directCost: number; monthly: number; yearly: number; yearlyHours: number };
export declare const MISSED_COST_DEFAULTS: Readonly<Required<MissedCostInput>>;
export declare function missedTaskCost(input?: MissedCostInput): MissedCostResult;
export declare function missedTaskSaving(input?: MissedCostInput, cutPercent?: number): { yearly: number; yearlyHours: number };
