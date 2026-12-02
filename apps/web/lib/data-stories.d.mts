export type DataStoryTable = { columns: string[]; rows: string[][] };
export type DataStorySection = { title: string; text?: string[]; table?: DataStoryTable; after?: string[] };
export type DataStory = {
  slug: string; eyebrow: string; title: string; metaTitle: string; metaDescription: string; lead: string[]; disclosure: string;
  key: Array<{ figure: string; text: string }>; sections: DataStorySection[]; meaningTitle: string; meaning: string[];
  cta: { title: string; text: string; button: string; href: string }; method: string[]; faq: Array<{ q: string; a: string }>;
  sources: Array<[string, string]>; checkedLabel: string;
};
export declare const STORIES_CHECKED: string;
export declare const NYC: Record<string, any>;
export declare const CHICAGO: Record<string, any>;
export declare const OSHA: Record<string, any>;
export declare const dataStories: DataStory[];
export declare const STORY_ROUTES: string[];
export declare function dataStoryBySlug(slug: string): DataStory | null;
export declare const STORY_LABELS: { key: string; method: string; reuseTitle: string; reuse: string; faq: string; sources: string };
