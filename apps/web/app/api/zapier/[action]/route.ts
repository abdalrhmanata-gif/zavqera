import { NextResponse, type NextRequest } from "next/server";
import { resolveRequestOrigin } from "../../../../lib/auth/redirect.mjs";
import { supabasePublishableKey, supabaseUrl } from "../../../../lib/supabase/config";
import { todayIn } from "../../../../lib/plan-dates.mjs";
import { callTool } from "../../../../lib/mcp/tools.mjs";
import { bearerToken } from "../../../../lib/mcp/http.mjs";
import { clientForToken, createMcpApi, userForToken } from "../../../../lib/mcp/data";
import { ZAPIER_ACTIONS, accountLabel, isAction, nextOpenStepId, shapeResult, toolArgs } from "../../../../lib/zapier.mjs";

// ZAVQERA's REST API for Zapier: one path per trigger, action or search.
// The token is the person's own OAuth token from zavqera.com, checked with
// Supabase Auth on every request, exactly like the MCP server at /mcp; row
// level security applies to everything. Answers are plain JSON.

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const HEADERS = { "Cache-Control": "no-store" };
const fail = (status: number, error: string, extra: Record<string, string> = {}) => NextResponse.json({ error }, { status, headers: { ...HEADERS, ...extra } });

type Context = { params: Promise<{ action: string }> };

async function handle(request: NextRequest, { params }: Context, method: "GET" | "POST") {
  const { action } = await params;
  if (!isAction(action)) return fail(404, "Unknown action.");
  if (ZAPIER_ACTIONS[action as keyof typeof ZAPIER_ACTIONS][0] !== method) return fail(405, `Use ${ZAPIER_ACTIONS[action as keyof typeof ZAPIER_ACTIONS][0]} for this action.`);
  if (!supabaseUrl || !supabasePublishableKey) return fail(503, "ZAVQERA's API is not available on this deployment.");

  const token = bearerToken(request.headers.get("authorization"));
  if (!token) return fail(401, "Connect your ZAVQERA account.");
  const client = clientForToken(token);
  const user = await userForToken(client, token);
  if (user === "unavailable") return fail(503, "ZAVQERA could not check the connection just now. Try again in a moment.", { "Retry-After": "5" });
  if (!user) return fail(401, "The connection to ZAVQERA expired or was removed. Reconnect your ZAVQERA account.");

  if (action === "me") {
    // The label tells two connected accounts apart in Zapier. If the address
    // cannot be read just now the connection still works, with a plain label.
    const { data } = await client.auth.getUser(token).catch(() => ({ data: { user: null } }));
    return NextResponse.json({ id: user.id, label: accountLabel(data.user?.email) }, { headers: HEADERS });
  }

  let input: Record<string, unknown> = {};
  if (method === "POST") {
    try { input = (await request.json()) as Record<string, unknown>; } catch { return fail(400, "Send the fields as JSON."); }
  } else {
    input = Object.fromEntries(new URL(request.url).searchParams.entries());
  }

  const origin = resolveRequestOrigin(request.headers, request.url);
  const context = { api: createMcpApi(client, user.id, origin), origin, today: todayIn("UTC") };
  const args = toolArgs(action, input) as Record<string, unknown>;

  // "Complete step" without a step: complete the Mission's next open step.
  if (action === "complete-step" && !args.step_id) {
    const detail = await callTool("get_mission", { mission_id: args.mission_id }, context);
    if (!detail || detail.isError) return fail(400, detail?.content?.[0]?.text ?? "Mission not found.");
    const stepId = nextOpenStepId((detail.structuredContent as { mission?: unknown } | undefined)?.mission);
    if (!stepId) return fail(400, "This Mission has no open step left.");
    args.step_id = stepId;
  }

  const tool = ZAPIER_ACTIONS[action as keyof typeof ZAPIER_ACTIONS][1]!;
  const result = await callTool(tool, args, context);
  if (!result) return fail(500, "Unknown tool.");
  if (result.isError) return fail(400, result.content?.[0]?.text ?? "ZAVQERA could not do this.");
  return NextResponse.json(shapeResult(action, result.structuredContent, input), { headers: HEADERS });
}

export function GET(request: NextRequest, context: Context) { return handle(request, context, "GET"); }
export function POST(request: NextRequest, context: Context) { return handle(request, context, "POST"); }
