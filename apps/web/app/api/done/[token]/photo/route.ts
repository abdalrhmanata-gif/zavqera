import { NextResponse, type NextRequest } from "next/server";
import { StepPhotoError, uploadStepPhoto } from "../../../../../lib/supabase/step-photo-repository";
import { isDoneToken } from "../../../../../lib/done-link.mjs";

const NO_STORE = { "Cache-Control": "no-store" };

/** A photo for the step behind a "Mark it done" link. The database checks the link. */
export async function POST(request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params;
    if (!isDoneToken(token)) return NextResponse.json({ error: "This link does not work." }, { status: 404, headers: NO_STORE });
    const form = await request.formData();
    const file = form.get("photo");
    if (!(file instanceof Blob)) return NextResponse.json({ error: "Choose a photo first." }, { status: 400, headers: NO_STORE });
    const path = await uploadStepPhoto({ rpc: "create_step_photo_slot_by_link", token }, file);
    return NextResponse.json({ path }, { headers: NO_STORE });
  } catch (error) {
    if (error instanceof StepPhotoError) return NextResponse.json({ error: error.message }, { status: error.status, headers: NO_STORE });
    return NextResponse.json({ error: "The photo could not be saved. Try again." }, { status: 500, headers: NO_STORE });
  }
}
