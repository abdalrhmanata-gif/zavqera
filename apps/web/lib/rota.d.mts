export declare const ROTA_LIMITS: Readonly<{ tasks: number; people: number; periods: number; name: number }>;
export declare const ROTA_EXAMPLE: { tasks: string; people: string };
export type Rota = { dates: string[]; rows: { task: string; cells: string[] }[]; load: Record<string, number> };
export declare function rotaLines(value: unknown, max: number): string[];
export declare function buildRota(options: { tasks: string[]; people: string[]; start?: string; every?: "day" | "week"; periods?: number }): Rota;
export declare function rotaAsPlan(rota: Rota, title?: string): string;
export declare function rotaAsList(rota: ReturnType<typeof buildRota>, people: string[], every: "day" | "week", today: string): { text: string; every: "day" | "week"; due: string; person: string | undefined }[] | null;
