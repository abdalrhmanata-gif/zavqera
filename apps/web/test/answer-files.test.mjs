import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { asModule } from "../../extension/sync-web.mjs";
import { ANSWER_FILES as W, ANSWER_FILES_PATH, blocksOfPaste, blocksOfText, documentOf, fileOf, plain, stepsOf, textOfBlocks } from "../lib/answer-files.mjs";
import { COUNTED_ROUTES, LINK_SOURCES } from "../lib/metrics-routes.mjs";

const inside = (file) => Buffer.from(file.bytes).toString("utf8");

test("the page makes files with the extension's own code", () => {
  assert.equal(readFileSync(new URL("../lib/answer-files-core.mjs", import.meta.url), "utf8"), asModule());
});

test("text becomes headings, lists, tables and code", () => {
  const blocks = blocksOfText("## Plan\nFirst **bold** and H<sub>2</sub>O\n\n1. One\n   - inner\n2. Two\n- [x] done\n\n| A | B |\n|---|---|\n| 1 | [x](https://a.com) |\n\n```\nlet a;\n```\n> said");
  assert.deepEqual(blocks.map((block) => block.type), ["h", "p", "li", "li", "li", "li", "table", "code", "p"]);
  assert.deepEqual(blocks.filter((block) => block.type === "li").map((block) => [block.mark, block.depth]), [["1.", 0], ["•", 1], ["2.", 0], ["☑", 0]]);
  assert.equal(plain(blocks[1].runs), "First bold and H₂O");
  assert.equal(blocks[6].rows[1][1][0].a, "https://a.com");
  assert.equal(blocksOfText("[x](javascript:alert(1))")[0].runs[0].a, "");
});

test("the example gives a Word and an Excel file", () => {
  const doc = documentOf(blocksOfText(W.exampleText));
  assert.equal(doc.title, "Coffee machines for a small shop");
  const word = fileOf(doc, "docx"), excel = fileOf(doc, "xlsx");
  assert.equal(word.name, "Coffee machines for a small shop.docx");
  assert.match(inside(word), /Bean to cup/);
  assert.match(inside(word), /copilot-to-pdf-word-excel\?utm_source=answer-file&amp;utm_medium=word/);
  assert.match(inside(excel), /<v>2200<\/v>/);
  assert.deepEqual(stepsOf(doc.blocks), ["Count the cups you sell in a week", "Measure the counter", "Ask two suppliers for a price with service"]);
});

test("a document written into the box reads back as the same document", () => {
  for (const text of [W.exampleText, "# A\n\n**b** and *i* and ***both*** and `x*y*` and [l](https://a.com/x_y)\n\n- one\n   1. in\n\n   more\n- [ ] t\n\n| a \\| b | c |\n|---|---|\n| **1** | |\n\n```\n# code\n  two\n```\n\n---\n\nsnake_case and 2 * 3"]) {
    const blocks = blocksOfText(text);
    assert.deepEqual(blocksOfText(textOfBlocks(blocks)), blocks);
  }
  const odd = [{ type: "p", depth: 0, runs: [{ t: "1. not a list, *not* italic, [no](https://a.com)", b: false, i: false, c: false, a: "" }] }];
  assert.equal(plain(blocksOfText(textOfBlocks(odd))[0].runs), plain(odd[0].runs));
  assert.equal(blocksOfText(textOfBlocks(odd))[0].type, "p");
});

test("the credit line can be left out", () => {
  const doc = documentOf(blocksOfText(W.exampleText), false);
  for (const format of ["docx", "xlsx"]) assert.doesNotMatch(inside(fileOf(doc, format)), /ZAVQERA|zavqera/, format);
});

test("without a styled copy the text is used, and nothing gives nothing", () => {
  assert.equal(blocksOfPaste(null, "# A\n- b")[1].type, "li");
  assert.deepEqual(blocksOfText(" \n\n"), []);
  assert.equal(documentOf([]).title, "Copilot answer");
});

test("the page is counted, and keeps to what is true", () => {
  assert.ok(COUNTED_ROUTES.includes(ANSWER_FILES_PATH) && COUNTED_ROUTES.includes(`${ANSWER_FILES_PATH}/saved`) && LINK_SOURCES.includes("answer-file"));
  assert.ok(W.metaDescription.length <= 165 && W.metaTitle.length <= 60);
  assert.match(W.trademark, /not affiliated with Microsoft/);
  assert.match(W.own.join(" "), /The only choice there was Word/);
});
