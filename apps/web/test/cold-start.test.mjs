import assert from "node:assert/strict";
import test from "node:test";
import nextConfig from "../next.config.mjs";

// An assistant's first question after a quiet spell wakes a new server
// function. Next.js loads every page of the site into it by default, and the
// answer waited for all of them: 4 to 8 seconds on 23 and 24 December 2026.
test("a waking server function loads only the page that was asked for", () => {
  assert.equal(nextConfig.experimental?.preloadEntriesOnStart, false);
});
