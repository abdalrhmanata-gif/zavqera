import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RecipeButtonPage, isRecipeButtonLanguage, recipeButtonMetadata } from "../../../components/recipe-button-page";
import { RECIPE_BUTTON_LANGUAGES } from "../../../lib/link-tools.mjs";

// /recipe-button in the languages with an address of their own.
export const dynamicParams = false;

export function generateStaticParams() {
  return RECIPE_BUTTON_LANGUAGES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return isRecipeButtonLanguage(lang) ? recipeButtonMetadata(lang) : {};
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isRecipeButtonLanguage(lang)) notFound();
  return <RecipeButtonPage lang={lang} />;
}
