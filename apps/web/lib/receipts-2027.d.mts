export type Promise2027 = { id: string; company: string; item: string; promised: string; due: string; status?: "open" | "kept" | "late" | "missed"; sources: Array<[string, string]> };
export type CompanyReceipt = { company: string; slug: string; items: Array<Promise2027 & { status: string }>; paid: number };
export declare const RECEIPTS_CHECKED: string;
export declare const RECEIPTS_YEAR: number;
export declare const PROMISES_2027: ReadonlyArray<Promise2027 & { status: string }>;
export declare const RECEIPTS: ReadonlyArray<CompanyReceipt>;
export declare function receiptFor(slug: string): CompanyReceipt | null;
export declare function companyReceiptNo(company: string): string;
export declare function dueLabel(iso: string): string;
export declare const RECEIPTS_LABELS: {
  metaTitle: string; metaDescription: string; eyebrow: string; title: string; lead: string; disclosure: string; checkedLabel: string;
  receipt: { header: (company: string) => string; no: string; due: string; total: string; paid: string; paidValue: (paid: number, total: number) => string; footer: string };
  sourcesLabel: string; promisedLabel: string; shareLabel: string;
  appleTitle: string; apple: string; lastYearTitle: string; lastYear: string; lastYearLink: { text: string; href: string };
  rulesTitle: string; rules: string[];
  cta: { title: string; text: string; href: string; button: string };
  promisesLink: string; ogAlt: string;
};
