export type MilestoneStatus = "on_time" | "late" | "open_with_work" | "done_not_closed";
export type MilestoneLike = { due_on?: string | null; closed_at?: string | null; state?: string; open_issues?: number; closed_issues?: number };
export type MilestoneScore = Record<MilestoneStatus, number> & { decided: number; onTimePct: number | null };
export declare function classifyMilestone(m: MilestoneLike, now: number): MilestoneStatus | null;
export declare function daysLateOf(m: MilestoneLike): number | null;
export declare function scoreMilestones(milestones: MilestoneLike[], now: number): MilestoneScore;
export declare function parseRepo(input: string): string | null;
export declare function badgeColor(pct: number | null): string;
export declare function badgeMarkdown(repo: string, pct: number | null, site?: string): string;
