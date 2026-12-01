import assert from "node:assert/strict";
import test from "node:test";
import { hasArabic, shapeArabic, visualLine } from "../lib/arabic-shape.mjs";

// The preview card draws Arabic itself, letter by letter. These pin the
// joined forms and the right-to-left order it must produce.

const codes = (text) => [...text].map((char) => char.codePointAt(0).toString(16));

test("letters take their joined forms, and lam-alef is one glyph", () => {
  // س initial, لا final (ligature), م isolated after a non-joining alef.
  assert.deepEqual(codes(shapeArabic("سلام")), ["feb3", "fefc", "fee1"]);
  // ب initial, ي medial, ت final.
  assert.deepEqual(codes(shapeArabic("بيت")), ["fe91", "fef4", "fe96"]);
  // A letter after alef starts again: ا isolated, ب isolated at the end.
  assert.deepEqual(codes(shapeArabic("اب")), ["fe8d", "fe8f"]);
  // Vowel marks are dropped rather than drawn on their own.
  assert.equal(shapeArabic("صُنع"), shapeArabic("صنع"));
});

test("an Arabic line is drawn right to left, with Latin words kept in their order", () => {
  const line = visualLine("أمر ChatGPT جاهز");
  assert.ok(line.includes("ChatGPT"));
  assert.ok(line.indexOf("ChatGPT") > 0);
  assert.equal([...line].pop(), shapeArabic("أمر")[0]);
  assert.equal(visualLine("Open a shop"), "Open a shop");
  // A number at the start does not make an Arabic line left to right.
  const count = visualLine("6 خطوات");
  assert.ok(count.endsWith("6"), count);
  assert.ok(hasArabic("خطة") && !hasArabic("plan"));
});
