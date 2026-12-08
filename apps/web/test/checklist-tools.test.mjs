import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { CHECKLIST_TOOLS, CHECKLIST_TOOL_LANGUAGES, checklistTool } from "../lib/checklist-tools.mjs";
import { checklistLanguage, checklists } from "../lib/checklists.mjs";
import { checklistsAr } from "../lib/checklists-ar.mjs";

test("every English checklist points to a tool page that exists", () => {
  for (const checklist of checklists) {
    const tool = checklistTool(checklist, "en");
    assert.ok(tool, checklist.slug);
    assert.ok(existsSync(new URL(`../app${tool.href}/page.tsx`, import.meta.url)), tool.href);
  }
  for (const href of Object.values(CHECKLIST_TOOLS)) assert.ok(existsSync(new URL(`../app${href}/page.tsx`, import.meta.url)), href);
});

test("translated checklists follow their English original, in their own language", () => {
  const ar = checklistsAr[0];
  const tool = checklistTool(ar, checklistLanguage(ar));
  assert.equal(tool.href, checklistTool({ slug: ar.en }).href);
  assert.match(tool.heading, /[؀-ۿ]/);
  for (const lang of CHECKLIST_TOOL_LANGUAGES) assert.ok(checklistTool(checklists[0], lang).name);
  assert.equal(checklistTool({ slug: "unknown" }), null);
});
