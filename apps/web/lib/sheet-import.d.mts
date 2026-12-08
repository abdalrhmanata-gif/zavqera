export type ImportedStep = { task: string; owner: string; due: string; proof: string };
export declare const IMPORT_LIMITS: Readonly<{ chars: number; rows: number; cell: number }>;
export declare const IMPORT_EXAMPLE: string;
export declare function splitRows(value: unknown): string[][];
export declare function headerMap(row: string[]): Record<"task" | "owner" | "due" | "proof", number | undefined> | null;
export declare function importRows(value: unknown): { steps: ImportedStep[]; header: boolean; skipped: number };
export declare function importAsPlan(steps: ImportedStep[], title?: string): string;
