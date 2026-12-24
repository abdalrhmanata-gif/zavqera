import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { planFromLink } from "../lib/make-link.mjs";
import { handleMcpMessage } from "../lib/mcp/protocol.mjs";
import { RESOLUTION_INSTRUCTIONS, RESOLUTION_SERVER_INFO, RESOLUTION_SOURCE, callResolutionTool, resolutionToolDescriptors } from "../lib/mcp/resolution-tools.mjs";
import { normaliseLinkSource } from "../lib/metrics-routes.mjs";
import { readReceipt } from "../lib/resolutions.mjs";

const origin = "https://zavqera.com";
const call = (name, args) => callResolutionTool(name, args, { origin });
const context = { listTools: resolutionToolDescriptors, callTool: call, serverInfo: RESOLUTION_SERVER_INFO, instructions: RESOLUTION_INSTRUCTIONS };

test("the server introduces itself, and the main one is unchanged", async () => {
  const own = await handleMcpMessage({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }, context);
  assert.equal(own.result.serverInfo.name, "zavqera-resolutions");
  const main = await handleMcpMessage({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }, { listTools: () => [], callTool: async () => null });
  assert.equal(main.result.serverInfo.name, "zavqera");
});

test("three tools, all read-only and without an account", async () => {
  const { result } = await handleMcpMessage({ jsonrpc: "2.0", id: 1, method: "tools/list" }, context);
  assert.deepEqual(result.tools.map((tool) => tool.name), ["plan_resolution", "make_check_in_link", "list_resolution_ideas"]);
  for (const tool of result.tools) {
    assert.deepEqual(tool.securitySchemes, [{ type: "noauth" }]);
    assert.equal(tool.annotations.readOnlyHint, true);
    assert.equal(tool.annotations.destructiveHint, false);
    assert.equal(tool.annotations.openWorldHint, false);
  }
});

test("a resolution becomes 12 dated check-ins, a receipt and a calendar", async () => {
  const { structuredContent: plan } = await call("plan_resolution", { resolution: "Read 24 books", kind: "read", first_name: "Sam" });
  assert.equal(plan.check_ins.length, 12);
  assert.equal(plan.check_ins[0].due, "2027-01-31");
  const receipt = new URL(plan.receipt_url);
  assert.deepEqual(readReceipt(receipt.searchParams), { goal: "Read 24 books", kind: "read", name: "Sam" });
  assert.equal(receipt.searchParams.get("utm_source"), RESOLUTION_SOURCE);
  assert.deepEqual(readReceipt(new URL(plan.calendar_url).searchParams), { goal: "Read 24 books", kind: "read", name: "Sam" });
  assert.ok(normaliseLinkSource(RESOLUTION_SOURCE));
});

test("a plan from the chat opens with the same steps", async () => {
  const steps = ["January: book 3 sessions & go", "February: train 3x a week | log it", "March: 100% of the plan"];
  const { structuredContent } = await call("make_check_in_link", { title: "Run a half marathon", steps });
  const opened = planFromLink(new URL(structuredContent.url).searchParams);
  assert.deepEqual(opened.steps, structuredContent.steps);
  assert.equal(opened.steps.length, 3);
});

test("bad input gets an answer the assistant can act on", async () => {
  for (const [name, args] of [
    ["plan_resolution", {}],
    ["plan_resolution", { resolution: "Read 24 books", kind: "nope" }],
    ["plan_resolution", { resolution: "Lose 10 kg", kind: "weight" }],
    ["make_check_in_link", { title: "x", steps: ["one"] }],
    ["make_check_in_link", { title: "x", steps: Array.from({ length: 13 }, (_, i) => `step ${i}`) }],
    ["make_check_in_link", { title: "x", steps: ["a step", 5] }],
  ]) assert.equal((await call(name, args)).isError, true, JSON.stringify(args));
  assert.equal(await call("nope", {}), null);
  assert.equal((await call("list_resolution_ideas", {})).structuredContent.ideas.length, 11);
});

test("the route reads no token, no cookie and no database", () => {
  const route = readFileSync(new URL("../app/resolutions/mcp/route.ts", import.meta.url), "utf8");
  assert.doesNotMatch(route, /supabase|cookies\(|authorization/i);
});
