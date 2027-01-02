// The HTTP edges of the MCP server: how an assistant finds out where to sign
// the person in (RFC 9728 protected resource metadata), the 401 challenge
// that starts sign-in, and the headers every answer carries. Pure.
//
// The authorization server is the project's Supabase Auth, acting as an
// OAuth 2.1 server with dynamic client registration: ChatGPT, Claude and
// Gemini register themselves there, the person approves on zavqera.com
// (/oauth/consent), and the token they receive is the person's own, so row
// level security applies to every tool exactly as on the website.

import { TOOL_SCOPES } from "./tools.mjs";

export const MCP_PATH = "/mcp";
/** The same server for stores that want every tool behind sign-in (Grok Marketplace, 2 January 2027). */
export const MCP_SIGNED_IN_PATH = "/mcp/signed-in";
const METADATA_ROOT = "/.well-known/oauth-protected-resource";
export const RESOURCE_METADATA_PATH = `${METADATA_ROOT}${MCP_PATH}`;

/** The issuer of tokens, as Supabase Auth names itself: `<project URL>/auth/v1`. */
export function authorizationServerFor(supabaseUrl) {
  return `${String(supabaseUrl).replace(/\/+$/, "")}/auth/v1`;
}

export function protectedResourceMetadata({ origin, supabaseUrl, path = MCP_PATH }) {
  return {
    resource: `${origin}${path}`,
    authorization_servers: [authorizationServerFor(supabaseUrl)],
    scopes_supported: [...TOOL_SCOPES],
    bearer_methods_supported: ["header"],
    resource_name: "ZAVQERA",
    resource_documentation: `${origin}/ai`,
    resource_policy_uri: `${origin}/privacy`,
    resource_tos_uri: `${origin}/terms`,
  };
}

const quote = (value) => String(value).replace(/["\\]/g, "");

/** The WWW-Authenticate value of a 401: where the metadata is, and why. */
export function authChallenge(origin, error, path = MCP_PATH) {
  const parts = [`resource_metadata="${origin}${METADATA_ROOT}${path}"`, `scope="${TOOL_SCOPES.join(" ")}"`];
  if (error) {
    parts.push(`error="invalid_token"`, `error_description="${quote(error)}"`);
  }
  return `Bearer ${parts.join(", ")}`;
}

/** The token from `Authorization: Bearer …`, or null. Never from the URL. */
export function bearerToken(header) {
  if (typeof header !== "string") return null;
  const match = /^Bearer\s+([A-Za-z0-9._~+/=-]+)\s*$/i.exec(header.trim());
  return match ? match[1] : null;
}

/**
 * Cross-origin access for browser-based MCP clients (such as the MCP
 * Inspector). Safe to open to every origin: the server reads no cookies,
 * only a bearer token the client sends on purpose.
 */
export const CORS_HEADERS = Object.freeze({
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version, Last-Event-ID",
  "Access-Control-Expose-Headers": "WWW-Authenticate, Mcp-Session-Id, MCP-Protocol-Version",
  "Access-Control-Max-Age": "86400",
});

/** The largest request answered without a token. A plan of 25 steps is far smaller. */
export const ANONYMOUS_MAX_BYTES = 64 * 1024;
/** The most messages in one batch answered without a token. */
export const ANONYMOUS_MAX_BATCH = 10;

/** Which assistant is calling, by the name it gives itself; for the counter only. */
export function assistantSource(userAgent) {
  const name = typeof userAgent === "string" ? userAgent : "";
  if (/openai|chatgpt/i.test(name)) return "chatgpt";
  if (/claude|anthropic/i.test(name)) return "claude";
  return "mcp";
}

/**
 * ChatGPT starts sign-in for one tool from a tool result that carries the
 * challenge; Claude and the MCP specification do it from an HTTP 401. This is
 * the first form, for a single call.
 */
export function signInResult(id, origin) {
  const message = "Sign in to ZAVQERA to use this tool.";
  return {
    jsonrpc: "2.0",
    id,
    result: {
      content: [{ type: "text", text: message }],
      isError: true,
      _meta: { "mcp/www_authenticate": [authChallenge(origin, message)] },
    },
  };
}
