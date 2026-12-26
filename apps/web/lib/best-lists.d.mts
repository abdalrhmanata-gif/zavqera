export type BestEntry = { name: string; url: string; sources: string[]; bestFor: string; price: string; proof: string; body: string };
export type BestList = {
  slug: string; lang: "en" | "ar"; checked: string; title: string; metaTitle: string; description: string; intro: string; disclosure: string;
  criteriaTitle: string; criteria: string[]; tableTitle: string; columns: string[]; entries: BestEntry[];
  verdictTitle: string; verdict: string[]; faqTitle: string; faq: Array<{ q: string; a: string }>;
  sourcesTitle: string; checkedLabel: string; checkedOn: string; ctaTitle: string; ctaText: string; ctaButton: string; ctaHref: string;
};
export declare const BEST_DATES: Record<string, string>;
export declare const BEST_LANGUAGES: Array<"en" | "ar">;
export declare const bestLists: BestList[];
export declare const BEST_ROUTES: string[];
export declare function bestListPath(slug: string, lang?: string): string;
export declare function bestListBySlug(slug: string, lang?: string): BestList | null;
