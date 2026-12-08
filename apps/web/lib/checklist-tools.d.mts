export type ChecklistTool = { href: string; name: string; pitch: string; heading: string; open: string };
export declare const CHECKLIST_TOOLS: Readonly<Record<string, string>>;
export declare const CHECKLIST_TOOL_LANGUAGES: readonly string[];
export declare function checklistTool(checklist: { slug: string; en?: string } | null | undefined, lang?: string): ChecklistTool | null;
