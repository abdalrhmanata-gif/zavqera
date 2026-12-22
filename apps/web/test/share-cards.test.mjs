import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

// 163 of 169 public pages were shared without a picture until 22 Dec 2026:
// a page that writes its own Open Graph block loses the site's picture.
const webRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(webRoot, path), "utf8");
const walk = (dir) => readdirSync(join(webRoot, dir), { withFileTypes: true }).flatMap((entry) =>
  entry.isDirectory() ? walk(join(dir, entry.name)) : entry.name.endsWith(".tsx") ? [join(dir, entry.name)] : []);

test("every Open Graph block names a picture, or sits beside one", () => {
  const without = [];
  for (const file of ["app", "components"].flatMap(walk)) {
    for (const match of read(file).matchAll(/openGraph: \{/g)) {
      const source = read(file);
      let depth = 0;
      let end = match.index + "openGraph: ".length;
      do { if (source[end] === "{") depth += 1; if (source[end] === "}") depth -= 1; end += 1; } while (depth > 0);
      if (/\bimages:/.test(source.slice(match.index, end))) continue;
      if (existsSync(join(webRoot, dirname(file), "opengraph-image.tsx"))) continue;
      without.push(relative(".", file));
    }
  }
  assert.deepEqual(without, []);
});

test("a card is drawn only for a known path, from files in the repository", () => {
  const route = read("app/og/[...path]/route.tsx");
  assert.match(route, /export const dynamicParams = false;/);
  assert.doesNotMatch(route, /searchParams|https?:\/\//, "no words or fonts from outside");
  for (const file of ["inter-latin", "cairo-latin", "cairo-arabic"]) for (const weight of [500, 700]) {
    assert.ok(existsSync(join(webRoot, "lib/card-fonts", `${file}-${weight}-normal.woff`)));
  }
});

test("X may fetch the drawn previews", () => {
  assert.match(read("app/robots.ts"), /allow: \["\/", "\/api\/og"\]/);
});
