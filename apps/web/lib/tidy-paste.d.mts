export declare const TIDY_PASTE_PATH: string;
export declare const TIDY_PASTE: {
  metaTitle: string; metaDescription: string; eyebrow: string; title: string; lead: string;
  input: string; placeholder: string; example: string; exampleText: string;
  output: string; empty: string; copy: string; copied: string; copyFailed: string; privacy: string; steps: string; stepsLink: string;
  cleansTitle: string; cleansColumns: string[]; cleans: string[][];
  addonTitle: string; addonStatus: string; addonText: string; addonSteps: string[]; addonDataTitle: string; addonData: string[];
  privacyLink: string; questionsTitle: string; questions: string[][]; trademark: string;
};
export declare function tidyToHtml(text: string): string;
export declare function tidySteps(text: string): string[];
