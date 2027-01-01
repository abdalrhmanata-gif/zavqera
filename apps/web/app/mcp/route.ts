import { NextResponse, type NextRequest } from "next/server";
import { resolveRequestOrigin } from "../../lib/auth/redirect.mjs";
import { supabasePublishableKey, supabaseUrl } from "../../lib/supabase/config";
import { todayIn } from "../../lib/plan-dates.mjs";
import { handleMcpPayload, parseErrorResponse } from "../../lib/mcp/protocol.mjs";
import { callTool, needsAccount, toolDescriptors, type McpApi } from "../../lib/mcp/tools.mjs";
import { ANONYMOUS_MAX_BATCH, ANONYMOUS_MAX_BYTES, assistantSource, authChallenge, bearerToken, CORS_HEADERS, signInResult } from "../../lib/mcp/http.mjs";
import { clientForToken, createMcpApi, createPublicMcpApi, startWorkspace, userForToken } from "../../lib/mcp/data";
import { tokenLooksCurrent } from "../../lib/mcp/identity.mjs";

// ZAVQERA's MCP server for ChatGPT, Claude and Gemini: Streamable HTTP,
// stateless, one JSON answer per POST. Connecting, listing the tools and the
// public tools (PUBLIC_TOOLS) need no token. A call to any other tool must carry the
// person's OAuth access token; without one the answer is a 401 that tells the
// assistant where to sign the person in, and the assistant then repeats the
// call.
//
// The token is checked with Supabase Auth before every call that needs the
// account, and only then. ChatGPT sends four messages for one call (connect,
// connect again, "initialized", the call), each with the token; checking all
// four cost the person more than a second (measured 31 December 2026). What
// needs no account is answered as it is to everybody, unless the token itself
// says it has expired: then the 401 lets the assistant renew it early.

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const EXPIRED = "The access token is missing, expired or revoked. Connect ZAVQERA again.";
const BASE_HEADERS = { ...CORS_HEADERS, "Cache-Control": "no-store" };

function unauthorized(origin: string, error?: string) {
  return NextResponse.json(
    { error: error ? "invalid_token" : "unauthorized", error_description: error ?? "Sign in to ZAVQERA to use these tools." },
    { status: 401, headers: { ...BASE_HEADERS, "WWW-Authenticate": authChallenge(origin, error) } },
  );
}

async function respond(payload: unknown, api: McpApi, origin: string) {
  const today = todayIn("UTC");
  const answer = await handleMcpPayload(payload, {
    listTools: toolDescriptors,
    callTool: (name, args) => callTool(name, args, { api, origin, today }),
  });
  if (answer === null) return new NextResponse(null, { status: 202, headers: BASE_HEADERS });
  return NextResponse.json(answer, { status: 200, headers: BASE_HEADERS });
}

/** A request without a token: what needs no account is answered, the rest asks for sign-in. */
async function answerWithoutToken(request: NextRequest, origin: string, source: ReturnType<typeof assistantSource>) {
  const text = await request.text();
  if (text.length > ANONYMOUS_MAX_BYTES) return unauthorized(origin);
  let payload: unknown;
  try {
    payload = JSON.parse(text);
  } catch {
    return unauthorized(origin);
  }
  if (Array.isArray(payload) && payload.length > ANONYMOUS_MAX_BATCH) return unauthorized(origin);
  if (needsAccount(payload)) {
    const id = Array.isArray(payload) ? undefined : (payload as { id?: unknown }).id;
    if (source === "chatgpt" && (typeof id === "string" || typeof id === "number")) {
      return NextResponse.json(signInResult(id, origin), { status: 200, headers: BASE_HEADERS });
    }
    return unauthorized(origin);
  }
  // needsAccount() let only public tools through, and they use only these.
  return respond(payload, createPublicMcpApi(origin, source) as McpApi, origin);
}

export async function POST(request: NextRequest) {
  const origin = resolveRequestOrigin(request.headers, request.url);
  if (!supabaseUrl || !supabasePublishableKey) {
    return NextResponse.json({ error: "ZAVQERA's assistant connection is not available on this deployment." }, { status: 503, headers: BASE_HEADERS });
  }

  const token = bearerToken(request.headers.get("authorization"));
  const source = assistantSource(request.headers.get("user-agent"));
  if (!token) return answerWithoutToken(request, origin, source);
  if (!tokenLooksCurrent(token)) return unauthorized(origin, EXPIRED);
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(parseErrorResponse(), { status: 400, headers: BASE_HEADERS });
  }
  // Only public tools and connecting: no account is reached, so none is asked for.
  if (!needsAccount(payload)) return respond(payload, createPublicMcpApi(origin, source) as McpApi, origin);

  const client = clientForToken(token);
  const workspace = startWorkspace(client);
  const user = await userForToken(client, token);
  if (user === "unavailable") {
    // Supabase Auth could not answer: ask the assistant to retry, not to reconnect.
    return NextResponse.json(
      { error: "temporarily_unavailable", error_description: "ZAVQERA could not check the connection just now. Try again in a moment." },
      { status: 503, headers: { ...BASE_HEADERS, "Retry-After": "5" } },
    );
  }
  if (!user) return unauthorized(origin, EXPIRED);

  return respond(payload, createMcpApi(client, user.id, origin, source, workspace), origin);
}

/** No server-sent stream: every answer comes back on its POST. */
export function GET() {
  return NextResponse.json({ error: "Send MCP messages with POST." }, { status: 405, headers: { ...BASE_HEADERS, Allow: "POST, OPTIONS" } });
}

/** Stateless: there is no session to end. */
export function DELETE() {
  return NextResponse.json({ error: "This server keeps no sessions." }, { status: 405, headers: { ...BASE_HEADERS, Allow: "POST, OPTIONS" } });
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: BASE_HEADERS });
}
