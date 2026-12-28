/** The words both "assign a checklist item" pages have. */
export type AssignAnswer = {
  metaTitle: string; metaDescription: string; title: string; answer: string; checked: string;
  waysTitle: string; ways: [string, string][];
  compareTitle: string; columns: string[]; rows: string[][];
  payTitle: string; pay: string;
  questionsTitle: string; questions: [string, string][];
  sourcesTitle: string; sources: [string, string][]; trademark: string;
};
export const TRELLO_FREE_PATH: string;
export const POWER_UP_URL: string;
export const TRELLO_FREE: AssignAnswer & {
  powerTitle: string; powerText: string; review: string; install: string;
  boardsTitle: string; boardsText: string; boards: { name: string; url: string; text: string }[];
  pictures: { src: string; width: number; height: number; alt: string }[]; pictureNote: string;
  limitsTitle: string; limits: string[];
};
