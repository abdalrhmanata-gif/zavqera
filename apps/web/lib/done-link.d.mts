export type DoneState = "open" | "done" | "cancelled" | "expired" | "gone" | "invalid";
export type DonePreview =
  | { state: "invalid" }
  | { state: Exclude<DoneState, "invalid">; title: string; missionName: string; dueOn: string | null; proofNote: string | null; proofUrl: string | null; hasPhoto: boolean };
export declare function isDoneToken(value: unknown): value is string;
export declare function doneLinkUrl(origin: string, token: string): string;
export declare function parseDonePreview(data: unknown): DonePreview;
export declare function doneLinkProblem(state: string): string;
