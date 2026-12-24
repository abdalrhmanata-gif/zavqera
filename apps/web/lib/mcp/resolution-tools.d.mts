import type { McpToolResult } from "./protocol.mjs";
export declare const RESOLUTION_SOURCE: string;
export declare const RESOLUTION_SERVER_INFO: Readonly<Record<string, unknown>>;
export declare const RESOLUTION_INSTRUCTIONS: string;
export declare const RESOLUTION_TOOLS: readonly { name: string; title: string; description: string; inputSchema: Record<string, unknown> }[];
export declare function resolutionToolDescriptors(): Record<string, unknown>[];
export declare function callResolutionTool(name: string, args: Record<string, unknown>, context: { origin: string }): Promise<McpToolResult | null>;
