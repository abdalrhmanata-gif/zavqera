import { NextResponse, type NextRequest } from "next/server";
import { resolveRequestOrigin } from "../../../lib/auth/redirect.mjs";
import { ANONYMOUS_MAX_BATCH, ANONYMOUS_MAX_BYTES, CORS_HEADERS, assistantSource } from "../../../lib/mcp/http.mjs";
import { LIST_INSTRUCTIONS, LIST_SERVER_INFO, callListTool, listToolDescriptors } from "../../../lib/mcp/list-tools.mjs";
import { handleMcpPayload, parseErrorResponse } from "../../../lib/mcp/protocol.mjs";
import { sharedLists } from "../../../lib/mcp/shared-lists";
import { todayIn } from "../../../lib/plan-dates.mjs";

// Shared lists as an MCP server of its own: four tools and no sign-in at all,
// for any assistant or agent that takes a remote server's address. The same
// tools are part of ZAVQERA's own server at /mcp. It never reads a token or a
// cookie.

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const HEADERS = { ...CORS_HEADERS, "Cache-Control": "no-store" };

export async function POST(request: NextRequest) {
  const text = await request.text();
  let payload: unknown;
  try {
    payload = text.length > ANONYMOUS_MAX_BYTES ? undefined : JSON.parse(text);
  } catch {
    payload = undefined;
  }
  if (payload === undefined || (Array.isArray(payload) && payload.length > ANONYMOUS_MAX_BATCH)) {
    return NextResponse.json(parseErrorResponse(), { status: 400, headers: HEADERS });
  }
  const context = {
    api: { lists: sharedLists(assistantSource(request.headers.get("user-agent"))) },
    origin: resolveRequestOrigin(request.headers, request.url),
    today: todayIn("UTC"),
  };
  const answer = await handleMcpPayload(payload, {
    listTools: listToolDescriptors,
    callTool: (name, args) => callListTool(name, args, context),
    serverInfo: LIST_SERVER_INFO,
    instructions: LIST_INSTRUCTIONS,
  });
  if (answer === null) return new NextResponse(null, { status: 202, headers: HEADERS });
  return NextResponse.json(answer, { status: 200, headers: HEADERS });
}

const notHere = () => NextResponse.json({ error: "Send MCP messages with POST." }, { status: 405, headers: { ...HEADERS, Allow: "POST, OPTIONS" } });
export const GET = notHere;
export const DELETE = notHere;

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: HEADERS });
}
