export type TodoMoveWords = {
  metaTitle: string; metaDescription: string; title: string; lead: string; moversTitle: string; movers: string; howTitle: string; how: string[]; factsTitle: string; facts: string[];
  limitsTitle: string; limits: string; questionsTitle: string; questions: [string, string][]; source: string; trademark: string;
};
export declare const TODO_MOVE_LANGUAGES: readonly string[];
export declare function todoMovePath(lang: string): string;
export declare const TODO_MOVE_SOURCES: readonly string[];
export declare const TODO_MOVE_WORDS: Readonly<Record<string, TodoMoveWords>>;
