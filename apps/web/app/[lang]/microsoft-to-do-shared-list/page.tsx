import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TodoMovePage, todoMoveMetadata } from "../../../components/todo-move-page";
import { TODO_MOVE_LANGUAGES } from "../../../lib/todo-move/index.mjs";

// The same page in the twelve other languages it is written in.
export const dynamicParams = false;

const LANGUAGES = TODO_MOVE_LANGUAGES.filter((lang) => lang !== "en");

export function generateStaticParams() {
  return LANGUAGES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return LANGUAGES.includes(lang) ? todoMoveMetadata(lang) : {};
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!LANGUAGES.includes(lang)) notFound();
  return <TodoMovePage lang={lang} />;
}
