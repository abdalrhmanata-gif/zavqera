type Pct = number;
export declare const DEADLINE_CHECKED: string;
export declare const DEADLINE_CSV: string;
export declare const DEADLINE_STUDY: {
  milestones: number; repos: number;
  overall: { onTime: number; late: number; openWithWork: number; doneNotClosed: number; onTimePct: Pct; latePct: Pct; openWithWorkPct: Pct; doneNotClosedPct: Pct };
  lateDays: { median: number; q1: number; q3: number; withinWeekPct: Pct; over90Pct: Pct };
  issues: { n: number; onTime: number; late: number; stillOpen: number; onTimePct: Pct; latePct: Pct; stillOpenPct: Pct; medianLateDays: number };
  byWeekday: Array<[string, number, Pct]>;
  byKind: Array<[string, number, Pct, Pct]>;
  bySize: Array<[string, number, Pct]>;
  byYear: Array<[number, number, Pct]>;
};
type Status = "on_time" | "late" | "open_with_work" | "done_not_closed";
export declare const DEADLINE_LABELS: {
  leaderboardLink: { text: string; href: string };
  metaTitle: string; metaDescription: string; eyebrow: string; title: string; lead: string[]; disclosure: string; checkedLabel: string;
  keyTitle: string; key: Array<{ figure: string; text: string }>;
  weekdayTitle: string; weekdayText: string; weekdayColumns: string[];
  kindTitle: string; kindText: string; kindColumns: string[];
  sizeTitle: string; sizeText: string; sizeColumns: string[];
  yearTitle: string; yearText: string; yearColumns: string[];
  meaningTitle: string; meaning: string[];
  cta: { title: string; text: string; href: string; button: string };
  check: {
    title: string; intro: string; label: string; placeholder: string; button: string; loading: string; privacy: string;
    badInput: string; notFound: string; rateLimited: string; failed: string;
    sinceNote: (date: string) => string; none: (repo: string) => string; scoreText: (decided: number) => string; compare: (pct: number, study: number) => string;
    badgeTitle: string; badgeText: string; copy: string; copied: string;
  };
  action: { title: string; text: string; href: string; button: string };
  status: Record<Status, string>;
  methodTitle: string; method: string[]; related: string;
  dataTitle: string; data: string; dataButton: string;
  reuseTitle: string; reuse: string;
  faqTitle: string; faq: Array<{ q: string; a: string }>;
  sourcesTitle: string; sources: Array<[string, string]>;
};
