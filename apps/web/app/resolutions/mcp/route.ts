import { NextResponse, type NextRequest } from "next/server";
import { resolveRequestOrigin } from "../../../lib/auth/redirect.mjs";
import { ANONYMOUS_MAX_BATCH, ANONYMOUS_MAX_BYTES, CORS_HEADERS } from "../../../lib/mcp/http.mjs";
import { handleMcpPayload, parseErrorResponse } from "../../../lib/mcp/protocol.mjs";
import { RESOLUTION_INSTRUCTIONS, RESOLUTION_SERVER_INFO, callResolutionTool, resolutionToolDescriptors } from "../../../lib/mcp/resolution-tools.mjs";

// The server behind "New Year's Resolutions ZAVQERA" in ChatGPT: three tools,
// no account, nothing stored (lib/mcp/resolution-tools.mjs). It never reads a
// token, a cookie or the database.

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
  const origin = resolveRequestOrigin(request.headers, request.url);
  const answer = await handleMcpPayload(payload, {
    listTools: resolutionToolDescriptors,
    callTool: (name, args) => callResolutionTool(name, args, { origin }),
    serverInfo: RESOLUTION_SERVER_INFO,
    instructions: RESOLUTION_INSTRUCTIONS,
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
