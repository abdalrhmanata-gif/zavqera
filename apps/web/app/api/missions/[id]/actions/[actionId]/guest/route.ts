import { NextResponse, type NextRequest } from "next/server";
import { clearStepGuest, setStepGuest, StepGuestError } from "../../../../../../../lib/supabase/step-guest-repository";
import { getAuthenticatedUser } from "../../../../../../../lib/supabase/server";
import { sendGuestStepEmail } from "../../../../../../../lib/team-email";
import { cleanGuestEmail, cleanGuestName } from "../../../../../../../lib/proof-report.mjs";
import { doneLinkUrl } from "../../../../../../../lib/done-link.mjs";
import { parseMissionObjective } from "../../../../../../../lib/mission-content.mjs";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Gives an open step to someone outside the team and emails them the
 * "Mark it done" link. The answer says whether the email went, so the page
 * can offer the link to send another way.
 */
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string; actionId: string }> }) {
  try {
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Request body must be an object." }, { status: 400 });
    const email = cleanGuestEmail(body.email);
    if (!email) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    const name = cleanGuestName(body.name);
    const { actionId } = await params;
    if (!UUID.test(actionId)) return NextResponse.json({ error: "Action not found." }, { status: 404 });
    const [given, user] = await Promise.all([setStepGuest({ actionId, email, name }), getAuthenticatedUser()]);
    const link = doneLinkUrl(request.nextUrl.origin, given.token);
    const sent = await sendGuestStepEmail({
      to: given.email,
      assignerEmail: user?.email ?? "",
      guestName: given.name,
      stepTitle: given.title,
      missionName: given.objective ? parseMissionObjective(given.objective).name : "",
      doneLink: link,
      idempotencyKey: `guest-step:${actionId}:${given.token.slice(0, 12)}`,
    });
    return NextResponse.json({ guest: { email: given.email, name: given.name }, sent, link });
  } catch (error) {
    if (error instanceof SyntaxError) return NextResponse.json({ error: "Malformed JSON." }, { status: 400 });
    if (error instanceof StepGuestError) return NextResponse.json({ error: error.message }, { status: error.status });
    return NextResponse.json({ error: "The step could not be sent. Try again." }, { status: 500 });
  }
}

/** Takes the step back from the guest; their link stops working. */
export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string; actionId: string }> }) {
  try {
    const { actionId } = await params;
    if (!UUID.test(actionId)) return NextResponse.json({ error: "Action not found." }, { status: 404 });
    await clearStepGuest(actionId);
    return NextResponse.json({ cleared: true });
  } catch (error) {
    if (error instanceof StepGuestError) return NextResponse.json({ error: error.message }, { status: error.status });
    return NextResponse.json({ error: "The step could not be changed. Try again." }, { status: 500 });
  }
}
