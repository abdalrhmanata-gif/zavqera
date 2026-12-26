import type { Change, SharedList } from "../shared-list.mjs";
import type { ListLanguage } from "../shared-list-words/index.mjs";
import type { McpToolResult } from "./protocol.mjs";

/** How the tools reach shared lists. Every method throws when the database can't be reached. */
export type McpSharedLists = {
  /** The new list's code, or null: not now. */
  create(list: { title: string; items: Change[]; lang: ListLanguage }): Promise<string | null>;
  /** Null: no such list. */
  read(code: string): Promise<SharedList | null>;
  /** The list afterwards. Null: no such list. "full": it can't hold that many. */
  change(code: string, changes: Change[]): Promise<SharedList | "full" | null>;
};
export type McpListContext = { api: { lists: McpSharedLists }; origin: string; today: string };

export declare const LIST_BOUNDS: Readonly<{ items: number; ticks: number; section: number }>;
export declare const LIST_TOOLS: readonly { name: string; title: string; description: string; inputSchema: Record<string, unknown>; annotations: Record<string, unknown> }[];
export declare const LIST_SERVER_INFO: Readonly<Record<string, unknown>>;
export declare const LIST_INSTRUCTIONS: string;
export declare function sharedListView(list: SharedList, code: string, today: string, origin: string): Record<string, unknown>;
export declare function listToolDescriptors(): Record<string, unknown>[];
export declare function callListTool(name: string, args: Record<string, unknown>, context: McpListContext): Promise<McpToolResult | null>;
