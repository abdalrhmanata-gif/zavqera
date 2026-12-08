export declare const MEETING_MAX_LENGTH: number;
export declare const MEETING_MAX_ITEMS: number;
export declare const MEETING_EXAMPLE: string;
export type ActionItem = { task: string; owner: string; due: string };
export declare function parseActionLine(raw: string, options?: { underActions?: boolean }): ActionItem | null;
export declare function parseMeetingNotes(value: unknown): { items: ActionItem[]; skipped: number };
export declare function actionItemsText(items: readonly ActionItem[]): string;
export declare function actionItemsAsPlan(items: readonly ActionItem[], title?: string): string;
