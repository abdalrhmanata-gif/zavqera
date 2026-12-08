export type HandoverKind = "shift" | "project";
export declare const HANDOVER_SECTIONS: Readonly<Record<HandoverKind, readonly string[]>>;
export declare const HANDOVER_LIMITS: Readonly<{ lines: number; chars: number }>;
export declare function handoverLines(text: string, limit?: number): string[];
export declare function handoverAsPlan(input?: { title?: string; to?: string; open?: string; confirm?: string }): string;
