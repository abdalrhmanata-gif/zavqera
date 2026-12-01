import { createSupabaseServerClient } from "./server";
import { isSupabaseConfigured } from "./config";
import { isProofToken, parseProofReport, type ProofReport } from "../proof-report.mjs";

// The proof report a business sends its client. Making and stopping one needs
// edit rights on the Mission; reading needs only the link, and is done with
// whatever session the visitor has, which is usually none.

const BUCKET = "step-proof";

export class ProofReportError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ProofReportError";
    this.status = status;
  }
}

export type ProofReportStatus = { token: string; views: number } | null;

function status(data: unknown): ProofReportStatus {
  const row = data as { token?: unknown; views?: unknown } | null;
  return row && isProofToken(row.token) ? { token: row.token, views: Number(row.views) || 0 } : null;
}

export async function createProofReport(missionId: string): Promise<{ token: string; views: number }> {
  const supabase = await createSupabaseServerClient();
  const result = await supabase.rpc("create_proof_report", { p_mission_id: missionId });
  if (result.error) throw new ProofReportError(result.error.code === "42501" ? "You cannot send proof for this mission." : "The proof link could not be made. Try again.", result.error.code === "42501" ? 403 : 500);
  const made = status(result.data);
  if (!made) throw new ProofReportError("The proof link could not be made. Try again.", 500);
  return made;
}

export async function revokeProofReport(missionId: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const result = await supabase.rpc("revoke_proof_report", { p_mission_id: missionId });
  if (result.error) throw new ProofReportError("The proof link could not be stopped. Try again.", result.error.code === "42501" ? 403 : 500);
}

/** The live report link of a Mission, for its editors. Null when none or unknown. */
export async function readProofReportStatus(missionId: string): Promise<ProofReportStatus> {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = await createSupabaseServerClient();
    const result = await supabase.rpc("proof_report_status", { p_mission_id: missionId });
    return result.error ? null : status(result.data);
  } catch {
    return null;
  }
}

/** The report behind a link, its photos signed for an hour. Null if the link does not work. */
export async function readProofReport(token: string): Promise<ProofReport | null> {
  if (!isProofToken(token) || !isSupabaseConfigured()) return null;
  try {
    const supabase = await createSupabaseServerClient();
    const result = await supabase.rpc("read_proof_report", { p_token: token });
    if (result.error) return null;
    const report = parseProofReport(result.data);
    if (!report) return null;
    const paths = report.steps.map((step) => step.photo).filter((path): path is string => Boolean(path));
    if (!paths.length) return report;
    const signed = await supabase.storage.from(BUCKET).createSignedUrls(paths, 60 * 60);
    const byPath = new Map((signed.data ?? []).filter((row) => row.signedUrl && row.path).map((row) => [row.path as string, row.signedUrl]));
    return { ...report, steps: report.steps.map((step) => ({ ...step, photoUrl: step.photo ? byPath.get(step.photo) ?? null : null })) };
  } catch {
    return null;
  }
}
