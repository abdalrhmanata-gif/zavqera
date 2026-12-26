import { RecipeButtonPage, recipeButtonMetadata } from "../../components/recipe-button-page";

// For people with a recipe site. This address is always English; Spanish,
// French and German have their own under /<language>/recipe-button.
export const metadata = recipeButtonMetadata("en");

export default function Page() {
  return <RecipeButtonPage lang="en" />;
}
