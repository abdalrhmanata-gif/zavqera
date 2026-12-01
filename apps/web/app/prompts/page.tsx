import type { Metadata } from "next";
import { PromptsIndex, promptsIndexMetadata } from "../../components/prompt-article";

export const metadata: Metadata = promptsIndexMetadata("en");

export default function PromptsPage() {
  return <PromptsIndex lang="en" />;
}
