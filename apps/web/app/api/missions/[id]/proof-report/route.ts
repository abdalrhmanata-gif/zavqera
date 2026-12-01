import { NextResponse, type NextRequest } from "next/server";
import { createProofReport, ProofReportError, revokeProofReport } from "../../../../../lib/supabase/proof-report-repository";
import { proofReportUrl } from "../../../../../lib/proof-report.mjs";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The link to send the client: the live one, or a new one. */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    if (!UUID.test(id)) return NextResponse.json({ error: "Mission not found." }, { status: 404 });
    const report = await createProofReport(id);
    return NextResponse.json({ url: proofReportUrl(request.nextUrl.origin, report.token), views: report.views });
  } catch (error) {
    if (error instanceof ProofReportError) return NextResponse.json({ error: error.message }, { status: error.status });
    return NextResponse.json({ error: "The proof link could not be made. Try again." }, { status: 500 });
  }
}

/** Stops the link at once. A new one can be made later. */
export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    if (!UUID.test(id)) return NextResponse.json({ error: "Mission not found." }, { status: 404 });
    await revokeProofReport(id);
    return NextResponse.json({ stopped: true });
  } catch (error) {
    if (error instanceof ProofReportError) return NextResponse.json({ error: error.message }, { status: error.status });
    return NextResponse.json({ error: "The proof link could not be stopped. Try again." }, { status: 500 });
  }
}
