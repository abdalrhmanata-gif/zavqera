export type DataReportSection = { title: string; text?: string[]; columns?: string[]; labels?: Record<string, string> };
export type DataReport = {
  lang: "nb" | "en"; slug: string; eyebrow: string; title: string; metaTitle: string; metaDescription: string;
  lead: string[]; disclosure: string; keyTitle: string; key: Array<{ figure: string; text: string }>;
  sections: { towns: DataReportSection; oslo: DataReportSection; causes: DataReportSection; repeat: DataReportSection; trend: DataReportSection };
  meaningTitle: string; meaning: string[]; ctaTitle: string; ctaText: string; ctaButton: string; ctaHref: string;
  methodTitle: string; method: string[]; reuseTitle: string; reuse: string; csvLabel: string;
  sourcesTitle: string; sourceLabels: Record<string, string>; updatedLabel: string; faqTitle: string; faq: Array<{ q: string; a: string }>;
};
export declare const SMILEFJES_DOWNLOADED: string;
export declare const SMILEFJES_LAST_INSPECTION: string;
export declare const SMILEFJES_SOURCES: Record<"data" | "file" | "scheme" | "priorities" | "license", string>;
export declare const SMILEFJES: {
  inspections: number; places: number; ordinary: number; followUps: number; resultShare: number[];
  byYear: Array<[number, number, number, number]>; since2022: { ordinary: number; badShare: number };
  byTown: Array<[string, number, number]>; osloByYear: Array<[number, number, number, number]>;
  causes: Array<[string, number]>; afterBad: { pairs: number; badAgain: number }; afterSmile: { pairs: number; bad: number };
  followUpSmile: number; repeat: { places: number; neverBad: number; badTwiceOrMore: number }; firstInspection: { places: number; bad: number };
};
export declare const dataReports: DataReport[];
export declare const DATA_CSV_PATH: string;
export declare const DATA_ROUTES: string[];
export declare function dataReportPath(report: DataReport): string;
export declare function dataReportBy(lang: string, slug: string): DataReport | null;
export declare function smilefjesCsv(): string;
