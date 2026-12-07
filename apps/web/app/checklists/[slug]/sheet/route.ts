import { checklistSheetBytes, checklistSheetFileName } from "../../../../lib/checklist-sheet.mjs";
import { checklists } from "../../../../lib/checklists.mjs";

// A ready-made checklist as a spreadsheet file, made once at build time.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return checklists.map((checklist) => ({ slug: checklist.slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const bytes = checklistSheetBytes(slug);
  if (!bytes) return new Response("Not found", { status: 404 });
  return new Response(bytes as unknown as BodyInit, {
    headers: {
      "Content-Type": "text/csv; charset=utf-16le",
      "Content-Disposition": `attachment; filename="${checklistSheetFileName(slug)}"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
