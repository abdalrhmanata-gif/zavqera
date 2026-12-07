import { checklistSheetBytes, checklistSheetFileName } from "../../../../../lib/checklist-sheet.mjs";
import { CHECKLIST_LANGUAGES, checklistBySlug, checklistLanguage, checklistsIn } from "../../../../../lib/checklists.mjs";

// A ready-made checklist in another language, as a spreadsheet made at build time.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return CHECKLIST_LANGUAGES.filter((lang) => lang !== "en").flatMap((lang) => checklistsIn(lang).map((checklist) => ({ lang, slug: checklist.slug })));
}

export async function GET(_request: Request, { params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const checklist = checklistBySlug(slug);
  const bytes = checklist && checklistLanguage(checklist) === lang ? checklistSheetBytes(slug) : null;
  if (!bytes) return new Response("Not found", { status: 404 });
  return new Response(bytes as unknown as BodyInit, {
    headers: {
      "Content-Type": "text/csv; charset=utf-16le",
      "Content-Disposition": `attachment; filename="${checklistSheetFileName(slug)}"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
