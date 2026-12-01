export type DueWhen = "overdue" | "today" | "tomorrow" | "soon";
export type DueSoonStep = { id: string; missionId: string; missionName: string; title: string; dueOn: string; when: DueWhen; yours: boolean };
export declare const DUE_SOON_DAYS: number;
export declare function daysBetween(from: string, to: string): number | null;
export declare function dueWhen(dueOn: string, today: string): DueWhen | null;
export declare function dueHorizon(today: string): string;
export declare function dueSoonSteps(input: { missions: Array<{ id: string; name: string; actions: Array<{ id: string; title: string; status: string }> }>; dueDates: Array<{ actionId: string; dueOn: string }>; assignedIds?: Set<string>; today: string }): DueSoonStep[];
export declare function utcToday(now?: Date): string;
