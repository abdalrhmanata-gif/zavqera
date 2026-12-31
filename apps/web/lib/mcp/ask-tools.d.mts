import type { Ask } from "../ask.mjs";

/** How the tools reach requests. Every method throws when the database can't be reached. */
export type McpAsks = {
  /** The new request's code, or why there is none. */
  create(ask: { asker: string; what: string; due: string | null; proof: string | null }): Promise<{ code: string; error?: undefined } | { code?: undefined; error: "LINK" | "BUSY" }>;
  /** Null: no such request. */
  read(code: string): Promise<Ask | null>;
};
export declare const ASK_BOUNDS: Readonly<{ people: number; links: number }>;
export declare const ASK_TOOLS: readonly { name: string; title: string; description: string; inputSchema: Record<string, unknown>; annotations: Record<string, unknown> }[];
