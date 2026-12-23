import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import { asModule } from "../../docs-addon/sync-parser.mjs";
import { COUNTED_ROUTES, LINK_SOURCES } from "../lib/metrics-routes.mjs";
import { TIDY_PASTE, tidySteps, tidyToHtml } from "../lib/tidy-paste.mjs";

// Tidy Paste: the Google Docs add-on in apps/docs-addon and the page /tidy-paste.
const addon = (file) => readFileSync(new URL(`../../docs-addon/src/${file}`, import.meta.url), "utf8");
const require = createRequire(import.meta.url);
const parser = require("../../docs-addon/src/Parser.js");
const words = require("../../docs-addon/src/Words.js");
const show = (runs) => runs.map((run) => { const looks = Object.keys(run).filter((key) => key !== "text"); return looks.length ? `{${run.text}|${looks.join()}}` : run.text; }).join("");
const line = (text) => { const found = parser.inline(text); return [found.marked, show(found.runs)]; };
const blocks = (text) => parser.parseLines(text.split("\n"));

test("the page and the add-on read text by the same rules", () => {
  assert.equal(readFileSync(new URL("../lib/tidy-parser.mjs", import.meta.url), "utf8"), asModule(addon("Parser.js")));
});

test("marks become looks", () => {
  assert.deepEqual(line("**Bold** and *it* and ***both*** and `co*de*`"), [true, "{Bold|bold} and {it|italic} and {both|bold,italic} and {co*de*|code}"]);
  assert.deepEqual(line("a **b *c* d** e"), [true, "a {b |bold}{c|bold,italic}{ d|bold} e"]);
  assert.deepEqual(line("**مهم:** النص"), [true, "{مهم:|bold} النص"]);
  assert.deepEqual(line("H<sub>2</sub>O and 1 \\* 2"), [true, "H{2|sub}O and 1 * 2"]);
});

test("ordinary text is left alone", () => {
  for (const text of ["2 * 3 * 4 and 5*3*2 and 2**3**4", "snake_case_name and __init__", "costs $5 and $10", "file ** name", "see [1] and (a)", "* not", "#tag", "a | b", "-5 degrees", "1.5 litres", "\\(\\begin{matrix}a\\end{matrix}\\)"]) {
    assert.deepEqual(blocks(text).map((block) => [block.type, block.marked, parser.plain(block.runs || [])]), text === "* not" ? [["item", true, "not"]] : [["paragraph", false, text]], text);
  }
});

test("simple formulas become text, and others stay as they were", () => {
  assert.equal(show(parser.formula("E = mc^2")), "E = mc{2|sup}");
  assert.equal(show(parser.formula("\\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}")), "(-b ± √(b{2|sup}-4ac))/2a");
  assert.equal(show(parser.formula("90^\\circ")), "90°");
  for (const text of ["\\begin{matrix}a\\end{matrix}", "\\unknown{x}", "a & b", "{a"]) assert.equal(parser.formula(text), null, text);
});

test("citation marks and tracking tags go", () => {
  assert.deepEqual(line("Fact.【4†source】 More :contentReference[oaicite:0]{index=0}."), [true, "Fact. More."]);
  assert.equal(parser.inline("[a](https://b.com/?a=1&utm_source=chatgpt.com#q)").runs[0].link, "https://b.com/?a=1#q");
  assert.equal(parser.inline("[a](javascript:alert(1))").marked, false);
});

test("lists, tables and code are found with their lines", () => {
  const found = blocks("1. a\n   - b\n2. c\n\n| A | B |\n|---|:-:|\n| 1 \\| 2 | **x** |\n\n```js\nlet a;\n```\n---");
  assert.deepEqual(found.map((block) => [block.type, block.from, block.to]), [["item", 0, 0], ["item", 1, 1], ["item", 2, 2], ["blank", 3, 3], ["table", 4, 6], ["blank", 7, 7], ["code", 8, 10], ["rule", 11, 11]]);
  assert.deepEqual(found.slice(0, 3).map((block) => [block.level, block.ordered, block.number]), [[0, true, 1], [1, false, 0], [0, true, 2]]);
  assert.deepEqual(found[4].rows.map((row) => row.map(show)), [["A", "B"], ["1 | 2", "{x|bold}"]]);
});

test("the clean version cannot carry a script", () => {
  const html = tidyToHtml("# <img src=x onerror=alert(1)>\n- [x](https://a.com/\"onclick=1) <script>\n| <b>a</b> | b |\n|---|---|\n| `<i>` | 2 |");
  assert.doesNotMatch(html, /<img|<script|<i>|"onclick/);
  assert.match(html, /&lt;img/);
  assert.equal(tidyToHtml("1. a\n   - b\n   - c\n2. d"), "<ol><li>a<ul><li>b</li><li>c</li></ul></li><li>d</li></ol>");
  assert.match(tidyToHtml("- [ ] a\n- [x] b"), /<li style="list-style-type:none">☐ a<\/li><li style="list-style-type:none">☑ b/);
  assert.deepEqual(tidySteps(TIDY_PASTE.exampleText), ["Lights: switch them on", "Coffee machine: heat to 93°C", "Count the till", "Unlock the door"]);
});

test("the add-on asks for the open document only, and has every word in every language", () => {
  assert.deepEqual(JSON.parse(addon("appsscript.json")).oauthScopes, ["https://www.googleapis.com/auth/documents.currentonly", "https://www.googleapis.com/auth/script.container.ui"]);
  assert.doesNotMatch(addon("Code.js"), /UrlFetchApp|DriveApp|PropertiesService|console\.|Logger\.|getActiveUser\(/);
  const keys = Object.keys(words.all.en).sort();
  for (const [language, list] of Object.entries(words.all)) assert.deepEqual(Object.keys(list).sort(), keys, language);
  for (const file of ["Sidebar.html", "Help.html", "Code.js"]) for (const [, key] of addon(file).matchAll(/\b(?:words|w)\.(\w+)/g)) assert.ok(["language", "rtl"].includes(key) || words.all.en[key], `${file}: ${key}`);
  assert.ok(LINK_SOURCES.includes("tidy-paste") && COUNTED_ROUTES.includes("/tidy-paste/copied"));
});

test("the menu does the work, and no test code is in the add-on", () => {
  const code = addon("Code.js");
  for (const name of ["tidyFromMenu", "tidySelectionFromMenu", "showSidebar", "showHelp"]) assert.match(code, new RegExp(`function ${name}\\(\\)[\\s\\S]*`), name);
  for (const [, name] of code.matchAll(/addItem\(words\.\w+, '(\w+)'\)/g)) assert.ok(code.includes(`function ${name}(`), name);
  assert.doesNotMatch(code, /TEST|fillTest/);
});
