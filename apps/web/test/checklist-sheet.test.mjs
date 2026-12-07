import assert from "node:assert/strict";
import test from "node:test";
import { checklistSheetText, checklistSheetBytes, checklistSheetFileName, checklistSheetPath } from "../lib/checklist-sheet.mjs";
import { checklists, checklistsIn, CHECKLIST_LANGUAGES } from "../lib/checklists.mjs";

test("every checklist in every language has a spreadsheet with one row per step", () => {
  for (const lang of CHECKLIST_LANGUAGES) {
    for (const checklist of lang === "en" ? checklists : checklistsIn(lang)) {
      const text = checklistSheetText(checklist.slug);
      assert.ok(text, checklist.slug);
      const rows = text.trimEnd().split("\r\n");
      assert.equal(rows.length, 1 + checklist.steps.length + 2, checklist.slug);
      assert.equal(rows[0].split("\t").length, 8);
      assert.match(rows.at(-1), /zavqera\.com/);
    }
  }
});

test("the file is UTF-16LE with a byte-order mark and an ASCII .csv name", () => {
  const slug = checklists[0].slug;
  const bytes = checklistSheetBytes(slug);
  assert.equal(bytes[0], 0xff);
  assert.equal(bytes[1], 0xfe);
  assert.match(checklistSheetFileName(slug), /^zavqera-[a-z0-9-]+\.csv$/);
  assert.match(checklistSheetPath(slug), /\/sheet$/);
  assert.equal(checklistSheetText("no-such-checklist"), null);
});
