export type ElonState = "on_time" | "late" | "not_delivered" | "not_due";
export type ElonPromise = {
  id: string; company: string; title: string; said: string; saidLabel: string; promised: string; due: string;
  outcome: string; outcomeDate?: string; sources: Array<[string, string]>; fromTracker?: boolean;
};
export type ElonRow = ElonPromise & { state: ElonState; multiplier: number | null; daysLate?: number };
export type ElonSummary = { rows: ElonRow[]; counted: number; onTime: number; late: number; notDelivered: number; notDue: number; median: number; medianDelivered: number };
export declare const ELON_CHECKED: string;
export declare const elonPromises: ElonPromise[];
export declare function elonRow(entry: ElonPromise, today?: Date): ElonRow;
export declare function elonSummary(today?: Date): ElonSummary;
export declare const ELON_LABELS: {
  metaTitle: string; metaDescription: string; eyebrow: string; title: string; lead: string; method: string; checked: string;
  keyTitle: string; medianText: (s: ElonSummary) => string; onTimeText: (s: ElonSummary) => string; notDeliveredText: (s: ElonSummary) => string;
  fairTitle: string; fair: string[]; tableTitle: string; columns: string[]; state: Record<ElonState, string>; growing: string;
  ctaTitle: string; ctaText: string; ctaButton: string; ctaHref: string; backToTracker: string; corrections: string; sources: string;
  trackerLink: string;
};
