import type { Repeat } from "./shared-list.mjs";

export type ReadyItem = { text: string; head?: true; every?: Repeat };
export type ReadyPage = {
  metaTitle: string; metaDescription: string; title: string; lead: string;
  parts: { title: string; points: string[] }[];
  questions: [question: string, answer: string][];
};
export type ReadyList = {
  slug: string; title: string; text: string; page?: ReadyPage;
  sections: { name: string; every?: Repeat; items: (string | { text: string; every: Repeat })[] }[];
};
export declare const READY_PATH: string;
export declare const READY_UPDATED: string;
export declare const READY_WORDS: Readonly<Record<"metaTitle" | "metaDescription" | "title" | "lead" | "all" | "list" | "questions" | "more" | "none" | "names" | "own" | "work" | "turnover" | "whoSees" | "fromList", string>>;
export declare const READY_LISTS: readonly ReadyList[];
export declare const READY_PAGES: readonly (ReadyList & { page: ReadyPage })[];
export declare function readyListPath(list: ReadyList): string;
export declare function readyPageBySlug(slug: string): (ReadyList & { page: ReadyPage }) | null;
export declare function readyItems(list: ReadyList): ReadyItem[];
export declare function readyCount(list: ReadyList): number;
