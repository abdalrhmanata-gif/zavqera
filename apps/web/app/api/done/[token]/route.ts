import { NextResponse, type NextRequest } from "next/server";
import { completeByLink, DoneLinkError } from "../../../../lib/supabase/done-link-repository";
import { normaliseProof } from "../../../../lib/step-proof.mjs";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * Marks the step behind a "Mark it done" link as done. Only this POST
 * changes anything: opening the link, or a mail scanner fetching it, only
 * shows the step.
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params;
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Request body must be an object." }, { status: 400, headers: NO_STORE });
    }
    const proof = normaliseProof({ note: body.evidenceNote, url: body.evidenceUrl });
    if (!proof.ok) return NextResponse.json({ error: proof.error }, { status: 400, headers: NO_STORE });
    const photoPath = typeof body.photoPath === "string" && body.photoPath ? body.photoPath : null;
    await completeByLink({ token, note: proof.note, url: proof.url, photoPath });
    return NextResponse.json({ state: "done" }, { headers: NO_STORE });
  } catch (error) {
    if (error instanceof SyntaxError) return NextResponse.json({ error: "Malformed JSON." }, { status: 400, headers: NO_STORE });
    if (error instanceof DoneLinkError) return NextResponse.json({ error: error.message }, { status: error.status, headers: NO_STORE });
    return NextResponse.json({ error: "The step could not be marked done. Try again." }, { status: 500, headers: NO_STORE });
  }
}
