import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { RECIPE_BUTTON_LANGUAGES, linkToolAddress, recipeButtonPath } from "../lib/link-tools.mjs";
import { COUNTED_ROUTES, normaliseLinkSource } from "../lib/metrics-routes.mjs";
import { PUBLIC_PAGES } from "../lib/public-cache.mjs";
import { RECIPE_BUTTON_WORDS } from "../lib/recipe-button-words.mjs";
import { BUTTON_FILE, BUTTON_WORDS, RECIPE_BUTTON_SOURCE, recipeButtonHtml, recipeLink, siteLine, textColor } from "../lib/recipe-button.mjs";
import { LIST_LANGUAGE_NAMES } from "../lib/shared-list-names.mjs";
import { listInLink } from "../lib/shared-list.mjs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const script = read("public/recipe-button.js");
const shape = (value) => (Array.isArray(value) ? value.map(shape) : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)])) : typeof value);

test("the file other sites load speaks the same languages with the same words", () => {
  assert.deepEqual(Object.keys(BUTTON_WORDS).sort(), Object.keys(LIST_LANGUAGE_NAMES).sort());
  for (const [lang, [button, tab]] of Object.entries(BUTTON_WORDS)) assert.ok(script.includes(`${lang}: [ '${button}', '${tab}' ],`), lang);
  assert.ok(script.includes(`utm_source=${RECIPE_BUTTON_SOURCE}`));
  assert.ok(script.includes(`src="${BUTTON_FILE}"`));
});

test("the file on Cloudflare was made from this source", () => {
  // Fails after a change? Run cloudflare/button/build.sh and upload the result, as its README says.
  assert.equal(createHash("sha256").update(script).digest("hex"), read("../../cloudflare/button/source.sha256").trim());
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
  assert.equal(siteLine({ lang: "en", color: "#0A7A72", text: " " }), "<script src=\"https://button.zavqera.com/recipe-button.js\" data-lang=\"en\" defer></script>");
  assert.equal(siteLine({ lang: "fr", color: "#ffd166", text: "Ma liste" }), "<script src=\"https://button.zavqera.com/recipe-button.js\" data-lang=\"fr\" data-color=\"#ffd166\" data-text=\"Ma liste\" defer></script>");
  assert.equal(textColor("#ffd166"), "#000000");
  assert.equal(textColor("#0a7a72"), "#ffffff");
});

test("visits and copies are counted", () => {
  assert.equal(normaliseLinkSource(RECIPE_BUTTON_SOURCE), "utm.recipe-button");
  for (const path of ["/recipe-button", "/recipe-button/site", "/recipe-button/one"]) assert.ok(COUNTED_ROUTES.includes(path), path);
});

test("the page has an address in each of its languages, counted, kept and in the sitemap", () => {
  assert.deepEqual(["en", ...RECIPE_BUTTON_LANGUAGES].sort(), Object.keys(RECIPE_BUTTON_WORDS).sort());
  for (const lang of RECIPE_BUTTON_LANGUAGES) {
    assert.equal(recipeButtonPath(lang), `/${lang}/recipe-button`);
    assert.ok(COUNTED_ROUTES.includes(recipeButtonPath(lang)), lang);
    assert.equal(linkToolAddress("/recipe-button", lang), `/${lang}/recipe-button`);
    // The language choice in the header: a language without a page of its own goes to the English one.
    for (const other of ["en", "nb", "ar"]) assert.equal(linkToolAddress(`/${lang}/recipe-button`, other), "/recipe-button");
  }
  for (const path of ["/nb/recipe-button", "/xx/recipe-button", "/recipe-button/site"]) assert.equal(linkToolAddress(path, "de"), null, path);
  assert.ok(PUBLIC_PAGES.some(({ source }) => source === `/:lang(${RECIPE_BUTTON_LANGUAGES.join("|")})/recipe-button`));
  assert.match(read("app/sitemap.ts"), /RECIPE_BUTTON_LANGUAGES/);
  assert.match(read("app/[lang]/recipe-button/page.tsx"), /dynamicParams = false/);
});

test("every language says the same things, fits a search result, and stays on the server", () => {
  const en = RECIPE_BUTTON_WORDS.en;
  const strings = (value) => (typeof value === "string" ? [value] : Object.values(value).flatMap(strings));
  for (const [lang, W] of Object.entries(RECIPE_BUTTON_WORDS)) {
    assert.deepEqual(shape(W), shape(en), lang);
    assert.ok(W.metaTitle.length <= 60 && W.metaDescription.length <= 160, `${lang} ${W.metaTitle.length} ${W.metaDescription.length}`);
    assert.ok(W.where.every((row) => row.length === W.whereColumns.length), lang);
    assert.deepEqual(W.where.slice(0, -1).map(([place]) => place), en.where.slice(0, -1).map(([place]) => place), lang);
    for (const [question] of W.questions) assert.match(question, /[?.]$/, `${lang} ${question}`);
    // What has to be typed exactly is the same in every language.
    const all = strings(W).join("\n");
    for (const exact of ['<div class="zavqera-list-place"></div>', "hello@zavqera.com", "button.zavqera.com/recipe-button.js", "Cloudflare", 'rel="nofollow"', "14", "6 K", "2026"]) assert.ok(all.includes(exact), `${lang} ${exact}`);
    if (lang !== "en") for (const text of strings({ ...W, where: [] })) assert.ok(!strings({ ...en, where: [] }).includes(text) || ["Color", "Questions"].includes(text), `${lang}: ${text}`);
    // The example has a heading in it, and opens as a list in the page's language.
    const link = recipeLink({ title: W.maker.exampleTitle, items: W.maker.exampleItems, lang });
    assert.equal(new URL(link).pathname, lang === "en" ? "/shared-list" : `/${lang}/shared-list`);
    assert.equal(listInLink(new URL(link).hash).items.filter((item) => item.endsWith(":")).length, 1, lang);
  }
  assert.doesNotMatch(read("components/recipe-button-maker.tsx"), /import \{.*recipe-button-words/);
});
