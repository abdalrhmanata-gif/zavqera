export type NeedPage = {
  path: string; metaTitle: string; metaDescription: string; title: string; answer: string;
  tryTitle: string; tryText: string; stepsTitle: string; steps: [string, string][];
  example?: { title: string; note: string; rows: [string, string, string][] };
  tableTitle?: string; columns?: string[]; rows?: string[][]; tableNote?: string;
  moreTitle: string; more: [string, string][]; links: [string, string][];
  limitsTitle: string; limits: string[]; priceTitle: string; price: string; priceLink: string;
  questionsTitle: string; questions: [string, string][];
};
export const CHATGPT_NEED_PATH: string;
export const PHOTO_NEED_PATH: string;
export const NEED_CHECKED: string;
export const NEED_PAGES: NeedPage[];
export function needPage(path: string): NeedPage | undefined;
