import assert from "node:assert/strict";
import test from "node:test";
import { titleInHead } from "../../../tool/warm-pages.mjs";
import nextConfig from "../next.config.mjs";

// One copy of a public page is kept at the edge and sent to everybody, so the
// title and the description have to be in <head> whoever asked first. The
// reason is in next.config.mjs; tool/warm-pages.mjs looks at every page of the
// live site after each deploy.
test("the title and the description are in the head for every visitor and crawler", () => {
  for (const agent of ["Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143.0 Safari/537.36", "Mozilla/5.0 (compatible; bingbot/2.0)", "GPTBot/1.3", "OAI-SearchBot/1.3", "ClaudeBot/1.0", "PerplexityBot/1.0", "zavqera-warm/1.0"]) {
    assert.ok(nextConfig.htmlLimitedBots.test(agent), agent);
  }
});

test("a page with its title in the body is noticed after a deploy", () => {
  assert.ok(titleInHead("<html><head><title>A</title></head><body></body></html>"));
  assert.ok(!titleInHead("<html><head></head><body><div hidden><title>A</title></div></body></html>"));
  assert.ok(!titleInHead("<html><head></head><body></body></html>"));
});
