export declare const PASTE_MAX_LENGTH: number;
export declare const PASTE_MIN_STEPS: number;
export declare const PASTE_MAX_STEPS: number;
export declare const PASTE_STEP_MAX_LENGTH: number;
export declare const PASTE_TITLE_MAX_LENGTH: number;
export declare const PASTE_EXAMPLE: string;

export type PastedPlan = { title: string; steps: string[]; dropped: number };

export declare function cleanStep(value: unknown): string;
export declare function parsePastedPlan(value: unknown): PastedPlan | null;
export declare function parseTypedList(value: unknown): PastedPlan | null;
export declare function pastedName(value: unknown): string;
export declare function sanitisePlan(value: unknown): PastedPlan | null;
export declare const PASTE_EXAMPLES: Record<"en" | "ar" | "es" | "fr" | "de" | "nb", string>;
