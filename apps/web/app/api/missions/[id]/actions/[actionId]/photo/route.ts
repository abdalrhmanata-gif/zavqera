import { NextResponse, type NextRequest } from "next/server";
import { StepPhotoError, uploadStepPhoto } from "../../../../../../../lib/supabase/step-photo-repository";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Stores a photo for a step and returns where it went. The photo is not on
 * the step yet: "Save as done" or "Save proof" puts it there, so a photo
 * chosen and then cancelled never shows up as proof.
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string; actionId: string }> }) {
  try {
    const { actionId } = await params;
    if (!UUID.test(actionId)) return NextResponse.json({ error: "Action not found." }, { status: 404 });
    const form = await request.formData();
    const file = form.get("photo");
    if (!(file instanceof Blob)) return NextResponse.json({ error: "Choose a photo first." }, { status: 400 });
    const path = await uploadStepPhoto({ rpc: "create_step_photo_slot", actionId }, file);
    return NextResponse.json({ path });
  } catch (error) {
    if (error instanceof StepPhotoError) return NextResponse.json({ error: error.message }, { status: error.status });
    return NextResponse.json({ error: "The photo could not be saved. Try again." }, { status: 500 });
  }
}
