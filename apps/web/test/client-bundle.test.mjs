import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

// Until 22 Dec 2026 every page sent all five translation tables to every
// visitor: 1.1 MB of JavaScript, about two thirds of the page's weight. One
// import in one client component was enough, so this follows the imports.

const webRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(webRoot, path), "utf8");

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
  entry.isDirectory() ? walk(join(dir, entry.name)) : /\.(tsx?|mjs)$/.test(entry.name) && !entry.name.endsWith(".d.mts") ? [join(dir, entry.name)] : []);

/** Files a module pulls into its own bundle: static imports only, types left out. */
function staticImports(file) {
  const source = readFileSync(file, "utf8");
  // A server action is called over the network, not bundled.
  if (/^\s*["']use server["']/.test(source)) return [];
  return [...source.matchAll(/^(?:import|export)\s+(?!type\b)(?:[^;]*?\sfrom\s+)?["'](\.[^"']+)["']/gm)].map((match) => {
    const base = resolve(dirname(file), match[1]);
    return [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts")].find((path) => existsSync(path) && /\.\w+$/.test(path));
  }).filter(Boolean);
}

test("no client component pulls a translation table into the page", () => {
  const roots = ["app", "components", "lib"].flatMap((dir) => walk(join(webRoot, dir)))
    .filter((file) => /^\s*["']use client["']/.test(readFileSync(file, "utf8")));
  assert.ok(roots.length > 30, `expected client components, found ${roots.length}`);
  const from = new Map(roots.map((file) => [file, null]));
  const queue = [...roots];
  while (queue.length) {
    const file = queue.pop();
    for (const next of staticImports(file)) if (!from.has(next)) { from.set(next, file); queue.push(next); }
  }
  assert.ok(from.has(join(webRoot, "lib/i18n-client.ts")), "the walk follows imports");
  const tables = [...from.keys()].filter((file) => file.includes("i18n-tables") || file.endsWith("lib/i18n.ts"));
  assert.deepEqual(tables.map((file) => `${relative(webRoot, file)} from ${relative(webRoot, from.get(file) ?? file)}`), []);
});

test("the browser fetches a table only when its language is shown", () => {
  const client = read("lib/i18n-client.ts");
  assert.match(client, /if \(typeof window === "undefined"\) \{\s*Object\.assign\(tables, \(require\("\.\/i18n"\)/, "only the server gets every table");
  for (const code of ["nb", "ar", "es", "fr", "de"]) assert.match(client, new RegExp(`${code}: \\(\\) => import\\("\\./i18n-tables/${code}"\\)`));
});

test("the component that waits for a table holds no state", () => {
  // A hook after the wait fails with React error 467 when the table arrives
  // while React replays the component.
  const text = read("components/localized-text.tsx");
  const gate = text.slice(text.indexOf("export function LanguageProvider"), text.indexOf("function LanguageState"));
  assert.match(gate, /use\(loadDictionary\(initial\)\)/);
  assert.doesNotMatch(gate, /use(State|Effect|Context|Ref|Memo|Callback)\(/);
});
