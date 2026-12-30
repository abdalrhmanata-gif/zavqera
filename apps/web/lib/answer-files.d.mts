export type AnswerRun = { t: string; b?: boolean; i?: boolean; c?: boolean; a?: string; br?: boolean };
export type AnswerBlock =
  | { type: "h"; level: number; runs: AnswerRun[] }
  | { type: "p"; depth: number; runs: AnswerRun[] }
  | { type: "li"; depth: number; mark: string; runs: AnswerRun[] }
  | { type: "code"; text: string }
  | { type: "table"; rows: AnswerRun[][][] }
  | { type: "hr" };
export type AnswerDocument = { title: string; blocks: AnswerBlock[]; credit: boolean };
export declare const ANSWER_FILES_PATH: string;
export declare const ANSWER_FILES: {
  metaTitle: string; metaDescription: string; eyebrow: string; title: string; lead: string;
  input: string; placeholder: string; example: string; exampleText: string; output: string; empty: string; clear: string;
  pdf: string; word: string; excel: string; pdfHint: string; saved: string; failed: string; credit: string; privacy: string; steps: string; stepsLink: string;
  ownTitle: string; own: string[]; compareColumns: string[]; compare: string[][]; getsTitle: string; gets: string[][];
  extensionTitle: string; extensionText: string; extensionLink: string; questionsTitle: string; questions: string[][]; trademark: string;
};
export declare function blocksOfText(text: string): AnswerBlock[];
export declare function blocksOfPaste(page: Element | null, text: string): AnswerBlock[];
export declare function textOfBlocks(blocks: AnswerBlock[]): string;
export declare function documentOf(blocks: AnswerBlock[], credit?: boolean): AnswerDocument;
export declare function fileOf(doc: AnswerDocument, format: "docx" | "xlsx"): { bytes: Uint8Array<ArrayBuffer>; name: string; type: string };
export declare function stepsOf(blocks: AnswerBlock[]): string[];
export declare function isRtl(text: string): boolean;
export declare function plain(runs: AnswerRun[]): string;
export declare const CREDIT_LINE: string;
export declare const CREDIT_LINK: string;
