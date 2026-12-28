export declare const ZAPIER_ACTIONS: Readonly<Record<"me" | "missions" | "find-mission" | "templates" | "next-steps" | "mission" | "steps" | "create-mission" | "create-mission-from-template" | "add-steps" | "complete-step", readonly [string, string | null]>>;
export declare function isAction(name: string): boolean;
export declare function lines(value: unknown): string[];
export declare function toolArgs(action: string, input?: Record<string, unknown>): Record<string, unknown>;
export declare function shapeResult(action: string, structured: unknown, input?: Record<string, unknown>): unknown;
export declare function nextOpenStepId(mission: unknown): string;
export declare function accountLabel(email: unknown): string;
