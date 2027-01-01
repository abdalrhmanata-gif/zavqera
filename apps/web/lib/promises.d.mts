export type PromiseStatus = "on_time" | "late_delivered" | "late" | "missed" | "cancelled" | "open";
export type TrackedPromise = {
  id: string; company: string; title: string; promised: string; due: string; status: PromiseStatus;
  outcome: string; outcomeDate?: string; note?: string; sources: Array<[string, string]>;
};
export declare const PROMISES_CHECKED: string;
export declare const PROMISE_STATUSES: PromiseStatus[];
export declare const trackedPromises: TrackedPromise[];
export declare function daysLate(entry: TrackedPromise, today?: Date): number;
export declare function daysLeft(entry: TrackedPromise, today?: Date): number;
export type PromiseSummary = { decided: number; onTime: number; lateShipped: number; notShipped: number; medianLateDays: number; open: number };
export declare function promiseSummary(entries?: TrackedPromise[], today?: Date): PromiseSummary;
export declare function verdict2026(entries?: TrackedPromise[]): TrackedPromise[];
export declare function sortedPromises(entries?: TrackedPromise[]): TrackedPromise[];
export declare function promiseCounts(entries?: TrackedPromise[]): Record<PromiseStatus, number>;
export declare const PROMISE_LABELS: {
  eyebrow: string; title: string; metaTitle: string; metaDescription: string; lead: string[]; method: string; checked: string;
  verdictTitle: string; verdictText: (v: TrackedPromise[]) => string; verdictFair: string; scoreboard: string; summary: (s: PromiseSummary) => string; filterAll: string; filterLabel: string; company: string; promised: string; outcome: string; sources: string;
  copyLink: string; copied: string; status: Record<PromiseStatus, string>; daysLate: string; daysLeft: string; daysOverdue: string;
  lessonTitle: string; lesson: string; ctaButton: string; ctaHref: string; correctionsTitle: string; corrections: string; suggest: string;
};
