import { NextResponse, type NextRequest } from "next/server";
import { resolveRequestOrigin } from "../../../lib/auth/redirect.mjs";
import { supabasePublishableKey, supabaseUrl } from "../../../lib/supabase/config";
import { todayIn } from "../../../lib/plan-dates.mjs";
import { handleMcpPayload, parseErrorResponse } from "../../../lib/mcp/protocol.mjs";
import { callsTool, callTool, signedInToolDescriptors } from "../../../lib/mcp/tools.mjs";
import { assistantSource, authChallenge, bearerToken, CORS_HEADERS, MCP_SIGNED_IN_PATH } from "../../../lib/mcp/http.mjs";
import { clientForToken, createMcpApi, startWorkspace, userForToken } from "../../../lib/mcp/data";
import { tokenLooksCurrent } from "../../../lib/mcp/identity.mjs";

// The same tools as /mcp, for stores whose rule is that every tool which
// writes anything needs sign-in (Grok Marketplace asked for it on 2 January
// 2027). Here nothing is answered without a token: the 401 starts sign-in at
// connection, and no tool runs before Supabase Auth has confirmed the person.
// /mcp itself stays as it is, because ChatGPT and Claude were reviewed with it.

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const EXPIRED = "The access token is missing, expired or revoked. Connect ZAVQERA again.";
const HEADERS = { ...CORS_HEADERS, "Cache-Control": "no-store" };

function unauthorized(origin: string, error?: string) {
  return NextResponse.json(
    { error: error ? "invalid_token" : "unauthorized", error_description: error ?? "Sign in to ZAVQERA to use these tools." },
    { status: 401, headers: { ...HEADERS, "WWW-Authenticate": authChallenge(origin, error, MCP_SIGNED_IN_PATH) } },
  );
}

export async function POST(request: NextRequest) {
  const origin = resolveRequestOrigin(request.headers, request.url);
  if (!supabaseUrl || !supabasePublishableKey) {
    return NextResponse.json({ error: "ZAVQERA's assistant connection is not available on this deployment." }, { status: 503, headers: HEADERS });
  }
  const token = bearerToken(request.headers.get("authorization"));
  if (!token) return unauthorized(origin);
  if (!tokenLooksCurrent(token)) return unauthorized(origin, EXPIRED);
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(parseErrorResponse(), { status: 400, headers: HEADERS });
  }

  const client = clientForToken(token);
  const workspace = callsTool(payload) ? startWorkspace(client) : undefined;
  const user = await userForToken(client, token);
  if (user === "unavailable") {
    return NextResponse.json(
      { error: "temporarily_unavailable", error_description: "ZAVQERA could not check the connection just now. Try again in a moment." },
      { status: 503, headers: { ...HEADERS, "Retry-After": "5" } },
    );
  }
  if (!user) return unauthorized(origin, EXPIRED);

  const api = createMcpApi(client, user.id, origin, assistantSource(request.headers.get("user-agent")), workspace);
  const today = todayIn("UTC");
  const answer = await handleMcpPayload(payload, {
    listTools: signedInToolDescriptors,
    callTool: (name, args) => callTool(name, args, { api, origin, today }),
  });
  if (answer === null) return new NextResponse(null, { status: 202, headers: HEADERS });
  return NextResponse.json(answer, { status: 200, headers: HEADERS });
}

/** No server-sent stream: every answer comes back on its POST. */
export function GET(request: NextRequest) {
  const origin = resolveRequestOrigin(request.headers, request.url);
  if (!bearerToken(request.headers.get("authorization"))) return unauthorized(origin);
  return NextResponse.json({ error: "Send MCP messages with POST." }, { status: 405, headers: { ...HEADERS, Allow: "POST, OPTIONS" } });
}

export function DELETE() {
  return NextResponse.json({ error: "This server keeps no sessions." }, { status: 405, headers: { ...HEADERS, Allow: "POST, OPTIONS" } });
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: HEADERS });
}
