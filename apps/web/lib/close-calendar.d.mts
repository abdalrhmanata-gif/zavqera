export type CloseItem = { step: string; date: string; day: number };
export declare const CLOSE_LIMITS: Readonly<{ days: number; steps: number }>;
export declare const CLOSE_STEPS: Readonly<Record<"en" | "nb" | "ar" | "es" | "fr" | "de", readonly string[]>>;
export declare function businessDaysAfter(month: string, count: number): string[];
export declare function closeSchedule(options: { month: string; days?: number; steps: readonly string[] }): CloseItem[];
export declare function closeCalendarIcs(schedule: CloseItem[], options: { month: string; now?: Date }): string;
export declare function closeAsPlan(schedule: CloseItem[], title?: string): string;
