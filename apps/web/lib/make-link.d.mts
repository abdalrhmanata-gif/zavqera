import type { PastedPlan } from "./pasted-plan.mjs";
export declare const MAKE_PATH: string;
export declare const MAKE_SOURCE: string;
export declare function planFromLink(searchParams: URLSearchParams): PastedPlan | null;
export declare function makeLink(origin: string, plan: { title: string; steps: string[] }): string;
export declare const MAKE_EXAMPLE: string;
export declare const MAKE_REQUEST: string;
