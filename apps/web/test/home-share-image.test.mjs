import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("the home page has its own share picture", () => {
  assert.ok(existsSync(new URL("../app/opengraph-image.tsx", import.meta.url)));
});

test("share pictures are announced on zavqera.com, not localhost", () => {
  assert.match(read("app/layout.tsx"), /metadataBase: new URL\("https:\/\/zavqera\.com"\)/);
});
