import assert from "node:assert/strict";
import test from "node:test";
import { PROMPT_LANGUAGES, PROMPT_SLUGS, assistantUrl, buildPrompt, exampleAnswer, promptName, promptPath, prompts, promptsIn } from "../lib/prompts.mjs";
import { parsePastedPlan } from "../lib/pasted-plan.mjs";
import { COUNTED_ROUTES } from "../lib/metrics-routes.mjs";
import { checklistBySlug } from "../lib/checklists.mjs";

// /prompts promises that the answer comes back as a clean checklist. These
// keep the examples honest: each reads as exactly its own steps, named after
// the page, and every prompt asks for the shape the paste box reads best.

const all = PROMPT_LANGUAGES.flatMap((lang) => promptsIn(lang));

test("every example answer reads back as exactly its steps, named after the page", () => {
  for (const prompt of all) {
    const plan = parsePastedPlan(exampleAnswer(prompt, { heading: true }));
    assert.ok(plan, prompt.slug);
    assert.deepEqual(plan.steps, prompt.example.steps, prompt.slug);
    assert.equal(plan.title, promptName(prompt), prompt.slug);
  }
});

test("every prompt asks for one numbered list in the reader's language, and every detail is a field", () => {
  for (const prompt of all) {
    const text = buildPrompt(prompt);
    if (prompt.lang === "ar") {
      assert.match(text, /قائمة واحدة مرقّمة/);
      assert.match(text, /أجب باللغة التي كتبتُ بها/);
    } else {
      assert.match(text, /One numbered list of/);
      assert.match(text, /No sub-points, no introduction and no summary/);
      assert.match(text, /Answer in the language I used/);
    }
    assert.doesNotMatch(text, /\{\w+\}/, `${prompt.slug} has an unfilled {key}`);
    for (const field of prompt.fields) assert.ok(text.includes(`[${field.label.toLowerCase()}]`), `${prompt.slug}: ${field.key} is never used`);
    const filled = buildPrompt(prompt, Object.fromEntries(prompt.fields.map((field) => [field.key, field.example])));
    for (const field of prompt.fields) assert.ok(filled.includes(field.example), `${prompt.slug}: ${field.key}`);
  }
});

test("pages are unique, described for search, counted, and link only to checklists that exist", () => {
  assert.equal(new Set(PROMPT_SLUGS).size, prompts.length);
  for (const prompt of all) {
    assert.match(prompt.slug, /^[a-z0-9-]+$/);
    assert.ok(prompt.metaTitle.length <= 80, prompt.slug);
    assert.ok(prompt.description.length >= 100 && prompt.description.length <= 200, `${prompt.slug}: ${prompt.description.length}`);
    assert.ok(COUNTED_ROUTES.includes(promptPath(prompt.slug, prompt.lang)), prompt.slug);
    if (prompt.checklist) assert.ok(checklistBySlug(prompt.checklist), prompt.checklist);
  }
  assert.ok(COUNTED_ROUTES.includes("/prompts"));
  assert.ok(COUNTED_ROUTES.includes("/ar/prompts"));
  // Every Arabic page has its English twin, so the two link as alternates.
  for (const prompt of promptsIn("ar")) assert.ok(PROMPT_SLUGS.includes(prompt.slug), prompt.slug);
});

test("the assistant links open a new chat with the prompt written in", () => {
  const text = buildPrompt(prompts[0], { place: "Oslo, Norway" });
  assert.equal(decodeURIComponent(assistantUrl("chatgpt", text).replace("https://chatgpt.com/?q=", "")), text);
  assert.equal(decodeURIComponent(assistantUrl("claude", text).replace("https://claude.ai/new?q=", "")), text);
});
