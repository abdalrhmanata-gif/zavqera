import { NextResponse, type NextRequest } from "next/server";
import { CORS_HEADERS, MCP_SIGNED_IN_PATH } from "../../../../../lib/mcp/http.mjs";
import { protectedResourceMetadataResponse } from "../../../../../lib/mcp/metadata-response";

export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  return protectedResourceMetadataResponse(request, MCP_SIGNED_IN_PATH);
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}
