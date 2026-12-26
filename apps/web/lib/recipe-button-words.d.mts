/** What the part in the browser says. */
export type RecipeMakerWords = Readonly<{
  lookTitle: string; lang: string; color: string; text: string; previewHint: string; exampleTitle: string; exampleItems: string;
  siteTitle: string; siteText: string; siteLabel: string; copyLine: string;
  oneTitle: string; oneText: string; recipeName: string; ingredients: string; ingredientsHint: string; htmlLabel: string; linkLabel: string; copyHtml: string; copyLink: string; copied: string; copyFailed: string;
}>;
export type RecipeButtonLanguage = "en" | "es" | "fr" | "de";
export const RECIPE_BUTTON_WORDS: Readonly<Record<RecipeButtonLanguage, Readonly<{
  metaTitle: string; metaDescription: string; eyebrow: string; title: string; points: string[]; fromList: string; lead: string;
  maker: RecipeMakerWords;
  whereTitle: string; whereColumns: string[]; where: string[][]; whereNote: string;
  questionsTitle: string; questions: [string, string][]; privacyLink: string; trademark: string;
}>>>;
