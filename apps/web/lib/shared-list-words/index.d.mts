import type en from "./en.mjs";
export type ListLanguage = "en" | "es" | "pt" | "fr" | "de" | "it" | "nl" | "pl" | "tr" | "nb" | "sv" | "da" | "ja" | "ar";
export type ListWords = Readonly<Record<keyof typeof en, string>>;
export declare const LIST_WORDS_BY_LANG: Readonly<Record<ListLanguage, ListWords>>;
export declare function isListLanguage(value: unknown): value is ListLanguage;
export declare function listDirection(lang: string): "rtl" | "ltr";
export declare function listLanguage(from: { own?: string; site?: string; header?: string | null; fallback?: string }): ListLanguage;
