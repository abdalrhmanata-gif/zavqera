import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { ASK_PATH } from "../lib/ask.mjs";
import { LINK_TOOL_LANGUAGES, LINK_TOOL_PATHS, SHARED_LANGUAGES, linkToolAddress, linkToolPath } from "../lib/link-tools.mjs";
import { LINK_TOOL_WORDS } from "../lib/link-tool-words.mjs";
import { LIST_PATH } from "../lib/live-list.mjs";
import { COUNTED_ROUTES } from "../lib/metrics-routes.mjs";
import { PASTE_MAX_STEPS } from "../lib/pasted-plan.mjs";
import { PUBLIC_PAGES } from "../lib/public-cache.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (path) => readFileSync(join(root, path), "utf8");
const shape = (value) => (Array.isArray(value) ? value.map(shape) : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)])) : typeof value);

test("both tools have an address in each language, counted, kept and in the sitemap", () => {
  assert.deepEqual([...LINK_TOOL_PATHS], [LIST_PATH, ASK_PATH]);
  assert.deepEqual(["en", ...LINK_TOOL_LANGUAGES].sort(), Object.keys(LINK_TOOL_WORDS).sort());
  assert.equal(linkToolPath(ASK_PATH, "de"), "/de/ask");
  for (const lang of ["en", "pt", "xx", "constructor", undefined]) assert.equal(linkToolPath(ASK_PATH, lang), "/ask");
  for (const path of LINK_TOOL_PATHS) for (const lang of LINK_TOOL_LANGUAGES) assert.ok(COUNTED_ROUTES.includes(linkToolPath(path, lang)), `${path} ${lang}`);
  assert.ok(PUBLIC_PAGES.some(({ source }) => source === `/:lang(${LINK_TOOL_LANGUAGES.join("|")})/:page(live-checklist|ask)`));
  for (const file of ["app/sitemap.ts", "lib/share-cards.ts"]) assert.match(read(file), /LINK_TOOL_LANGUAGES/);
  for (const page of ["live-checklist", "ask"]) assert.match(read(`app/[lang]/${page}/page.tsx`), /dynamicParams = false/);
});

test("the language choice in the header goes to the same page in that language, and touches no other page", () => {
  for (const [from, lang, to] of [
    ["/ask", "de", "/de/ask"], ["/de/ask", "fr", "/fr/ask"], ["/de/ask", "en", "/ask"], ["/ar/live-checklist", "nb", "/nb/live-checklist"],
    ["/shared-list", "es", "/es/shared-list"], ["/ja/shared-list", "en", "/shared-list"], ["/pt/shared-list", "ar", "/shared-list"],
  ]) assert.equal(linkToolAddress(from, lang), to, `${from} ${lang}`);
  for (const path of ["/", "/pricing", "/ask/abcdefghjk23", "/p/abcdefghjk23", "/l/abcdefghjk23", "/ja/ask", "/ar/shared-list", "/de/checklists", "/xx/ask", "", null]) assert.equal(linkToolAddress(path, "de"), null, String(path));
  for (const lang of SHARED_LANGUAGES) assert.equal(linkToolAddress(`/${lang}/shared-list`, lang), `/${lang}/shared-list`);
});

test("every language says the same things, and the titles fit a search result", () => {
  for (const [lang, words] of Object.entries(LINK_TOOL_WORDS)) {
    assert.deepEqual(shape(words), shape(LINK_TOOL_WORDS.en), lang);
    for (const tool of ["list", "ask"]) {
      const { metaTitle, metaDescription, all } = words[tool];
      assert.ok(metaTitle.length <= 60 && metaDescription.length <= 160, `${lang} ${tool} ${metaTitle.length} ${metaDescription.length}`);
      for (const [question, answer] of all) { assert.match(question, /[?؟]$/, `${lang} ${question}`); assert.ok(answer.length <= 230, `${lang} ${question}`); }
    }
    // The figures in the answers are the ones the product keeps to.
    const list = words.list.all.flat().join(" "), ask = words.ask.all.flat().join(" ");
    assert.ok(list.includes(String(PASTE_MAX_STEPS)) && list.includes("30"), lang);
    assert.ok(ask.includes("60"), lang);
  }
  const rules = read("lib/live-list.mjs") + read("lib/ask.mjs");
  assert.match(rules, /30 days after the last tick, and after a year at the latest/);
  assert.match(rules, /deleted 60 days after the last change/);
});

test("the words stay on the server and the header's file imports nothing", () => {
  assert.doesNotMatch(read("lib/link-tools.mjs"), /^import /m);
  const files = ["components", "app"].flatMap((dir) => readdirSync(join(root, dir), { recursive: true }).filter((file) => /\.tsx?$/.test(file)).map((file) => join(dir, file)));
  for (const file of files) {
    const text = read(file);
    if (/^\s*["']use client["']/.test(text)) assert.doesNotMatch(text, /link-tool-words|shared-list-questions|link-tool-parts/, file);
  }
});
