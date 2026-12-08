export type WorkItem = { task: string; proof: string };
export type WorkReport = { business: string; client: string; job: string; date: string; by: string; note: string; items: WorkItem[] };
export declare const REPORT_LIMITS: Readonly<{ field: number; note: number; items: number; item: number; proof: number }>;
export declare const REPORT_EXAMPLE: { business: string; client: string; job: string; by: string; note: string; lines: string };
export declare function parseWorkLines(value: unknown): WorkItem[];
export declare function cleanReport(value: unknown): WorkReport;
export declare function encodeReport(report: unknown): string;
export declare function decodeReport(code: unknown): WorkReport | null;
export declare function reportAsPlan(report: unknown): string;
