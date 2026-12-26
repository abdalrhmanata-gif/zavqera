import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { COUNTED_ROUTES, normaliseLinkSource } from "../lib/metrics-routes.mjs";
import { BUTTON_WORDS, RECIPE_BUTTON, RECIPE_BUTTON_SOURCE, recipeButtonHtml, recipeLink, siteLine, textColor } from "../lib/recipe-button.mjs";
import { LIST_LANGUAGE_NAMES } from "../lib/shared-list-names.mjs";
import { listInLink } from "../lib/shared-list.mjs";

const script = readFileSync(new URL("../public/recipe-button.js", import.meta.url), "utf8");

test("the file other sites load speaks the same languages with the same words", () => {
  assert.deepEqual(Object.keys(BUTTON_WORDS).sort(), Object.keys(LIST_LANGUAGE_NAMES).sort());
  for (const [lang, [button, tab]] of Object.entries(BUTTON_WORDS)) assert.ok(script.includes(`${lang}: [ '${button}', '${tab}' ],`), lang);
  assert.ok(script.includes(`utm_source=${RECIPE_BUTTON_SOURCE}`));
});

test("the file asks nobody for anything and leaves nothing behind", () => {
  assert.doesNotMatch(script, /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|document\.cookie|localStorage|sessionStorage|new Image|import\(|\beval\(|new Function/);
  // innerHTML only for the textarea that turns "&amp;" into "&".
  assert.equal(script.match(/innerHTML/g).length, 1);
  assert.match(script, /decoder = document\.createElement\( 'textarea' \)/);
});

test("one recipe becomes a link that opens the list as it was written", () => {
  const link = recipeLink({ title: "Mum's \"best\" pie & more", items: "- 2 eggs\r\n\n1/2 cup milk | cream\nFor the top:\n100% cocoa (dark) + nuts #1", lang: "de" });
  const url = new URL(link);
  assert.equal(url.pathname, "/de/shared-list");
  assert.deepEqual(listInLink(url.hash), { title: "Mum's \"best\" pie & more", items: ["2 eggs", "1/2 cup milk / cream", "For the top:", "100% cocoa (dark) + nuts #1"] });
  assert.equal(recipeLink({ title: "Empty", items: " \n ", lang: "en" }), "");
  assert.equal(new URL(recipeLink({ title: "x", items: "y", lang: "ar" })).pathname, "/shared-list");
});

test("what somebody types cannot break out of the code they copy", () => {
  const nasty = "\"><script>alert(1)</script>'";
  const html = recipeButtonHtml({ title: nasty, items: nasty, lang: nasty, color: "red;background:url(x)", text: nasty });
  assert.doesNotMatch(html, /<script|url\(/);
  assert.equal(html.match(/</g).length, 4);
  assert.doesNotMatch(siteLine({ lang: "en", color: "x", text: nasty }).slice(8, -10), /[<>]/);
});

test("the line for a whole site holds only what was changed", () => {
  assert.equal(siteLine({ lang: "en", color: "#0A7A72", text: " " }), "<script src=\"https://zavqera.com/recipe-button.js\" data-lang=\"en\" defer></script>");
  assert.equal(siteLine({ lang: "fr", color: "#ffd166", text: "Ma liste" }), "<script src=\"https://zavqera.com/recipe-button.js\" data-lang=\"fr\" data-color=\"#ffd166\" data-text=\"Ma liste\" defer></script>");
  assert.equal(textColor("#ffd166"), "#000000");
  assert.equal(textColor("#0a7a72"), "#ffffff");
});

test("visits and copies are counted, and the page says what the file does", () => {
  assert.equal(normaliseLinkSource(RECIPE_BUTTON_SOURCE), "utm.recipe-button");
  for (const path of ["/recipe-button", "/recipe-button/site", "/recipe-button/one"]) assert.ok(COUNTED_ROUTES.includes(path), path);
  assert.ok(RECIPE_BUTTON.metaDescription.length <= 160, String(RECIPE_BUTTON.metaDescription.length));
  assert.ok(RECIPE_BUTTON.where.every((row) => row.length === RECIPE_BUTTON.whereColumns.length));
});
