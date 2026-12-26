import type { AppLanguage } from "./i18n-core";
export interface LinkToolText {
  name: [name: string, text: string];
  metaTitle: string;
  metaDescription: string;
  title: string;
  points: string[];
  all: [question: string, answer: string][];
}
export interface LinkToolWords {
  questions: string;
  more: string;
  language: string;
  home: [heading: string, text: string];
  shared: [name: string, text: string];
  list: LinkToolText;
  ask: LinkToolText;
}
export declare const LINK_TOOL_WORDS: Readonly<Record<AppLanguage, LinkToolWords>>;
