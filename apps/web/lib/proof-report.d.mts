export type ProofStep = { title: string; done: boolean; completedAt: string | null; note: string | null; url: string | null; photo: string | null; dueOn: string | null; photoUrl?: string | null };
export type ProofReport = { business: string; missionName: string; closed: boolean; steps: ProofStep[]; done: number; total: number };
export declare function isProofToken(value: unknown): value is string;
export declare function proofReportUrl(origin: string, token: string): string;
export declare function parseProofReport(data: unknown): ProofReport | null;
export declare function reportPlan(report: ProofReport): { title: string; steps: string[] };
export declare function cleanGuestEmail(value: unknown): string | null;
export declare function cleanGuestName(value: unknown): string | null;
export declare function guestRefusal(message?: string): string;
