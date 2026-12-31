import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import { firstSupportedLanguage, languagesFromAcceptHeader } from "../lib/language-preference.mjs";
import { visits } from "../../../tool/warm-pages.mjs";
import { LANGUAGE_COOKIE_NAME, PUBLIC_PAGES, publicCacheHeaders, sessionCookies } from "../lib/public-cache.mjs";

const { pathToRegexp } = createRequire(import.meta.url)("next/dist/compiled/path-to-regexp");
const rules = publicCacheHeaders("https://abc.supabase.co");
const keeps = (rule) => rule.headers.some((header) => header.key === "Netlify-CDN-Cache-Control");

/** Whether an answer to this request may be kept, by the rules next.config gets. */
function kept(path, { cookies = {}, query = {}, headers = {} } = {}) {
  const from = { cookie: cookies, query, header: headers };
  const present = ({ type, key, value }) => {
    const found = from[type][key];
    return Boolean(found) && (value === undefined || new RegExp(`^${value}$`).test(found));
  };
  return rules.some((rule) => keeps(rule)
    && pathToRegexp(rule.source, [], { strict: true, sensitive: false }).test(path)
    && (rule.has ?? []).every(present)
    && !(rule.missing ?? []).some(present));
}

test("a page with someone's own content is never kept", () => {
  for (const path of ["/app", "/app/missions/1", "/app/billing", "/auth/sign-in", "/auth/callback", "/share/m/abc", "/proof/abc", "/invite/abc", "/done/abc",
    "/p/abc", "/make", "/oauth/consent", "/api/notifications", "/mcp", "/resolutions/r", "/who-quits-first/ABCD", "/try/import"]) {
    assert.equal(kept(path), false, path);
  }
});

test("a request with a session is never kept, whole or in parts", () => {
  assert.equal(kept("/"), true);
  assert.equal(kept("/", { cookies: { "sb-abc-auth-token": "x" } }), false);
  assert.equal(kept("/", { cookies: { "sb-abc-auth-token.0": "x", "sb-abc-auth-token.1": "y" } }), false);
  assert.deepEqual(publicCacheHeaders(undefined), [], "without the cookie's name nothing may be kept");
  assert.deepEqual(sessionCookies("https://abc.supabase.co"), ["sb-abc-auth-token", "sb-abc-auth-token.0"]);
});

test("the plan in the address of /try is not stored", () => {
  assert.equal(kept("/try"), true);
  assert.equal(kept("/try", { query: { plan: "secret" } }), false);
  assert.equal(kept("/try", { query: { goal: "secret" } }), false);
});

test("an address with where someone came from is not stored, and does not split the store", () => {
  for (const key of ["fbclid", "utm_source", "f", "repo"]) assert.equal(kept("/", { query: { [key]: "x" } }), false, key);
  assert.equal(kept("/resolutions", { query: { k: "habit" } }), true);
});

test("a page that reads a query parameter on the server has it in its key", () => {
  const app = new URL("../app/", import.meta.url);
  const pages = readdirSync(app, { recursive: true }).filter((name) => name.endsWith("page.tsx") && !/^(app|auth|oauth)\//.test(name));
  const reading = pages.filter((name) => /searchParams/.test(readFileSync(new URL(name.replaceAll("[", "%5B").replaceAll("]", "%5D"), app), "utf8"))).map((name) => `/${name.replace(/\/?page\.tsx$/, "")}`);
  const listed = PUBLIC_PAGES.filter((page) => page.reads.length).map((page) => page.source);
  // /resolutions/r is a personal receipt and /ask/[code] one person's request: never kept.
  assert.deepEqual(reading.filter((path) => path !== "/resolutions/r" && path !== "/ask/[code]").sort(), listed.sort());
});

test("every kept address always answers with the same key", () => {
  for (const { source, reads } of PUBLIC_PAGES) {
    const always = rules.filter((rule) => rule.source === source && !rule.has && !rule.missing);
    assert.equal(always.length, 1, source);
    const vary = always[0].headers.find((header) => header.key === "Netlify-Vary").value;
    assert.equal(vary, `query=${["_rsc", ...reads].join("|")},language=en|nb+no+nn|ar|es|fr|de,cookie=${LANGUAGE_COOKIE_NAME}|sb-abc-auth-token|sb-abc-auth-token.0`);
  }
  assert.match(readFileSync(new URL("../lib/i18n-core.ts", import.meta.url), "utf8"), new RegExp(`LANGUAGE_COOKIE = "${LANGUAGE_COOKIE_NAME}"`));
});

test("a page is kept only when its language is beyond doubt", () => {
  const ask = (value) => kept("/", { headers: { "accept-language": value } });
  for (const value of ["en-US,en;q=0.9", "nb-NO,nb;q=0.9,no;q=0.8,en;q=0.5", "no", "ar", "ar-SA,ar;q=0.9,en;q=0.8", "de-DE", "es-419,es;q=0.9"]) {
    assert.equal(ask(value), true, value);
    // The first name decides for the server too, so the copy is in that language.
    const first = value.split(/[-,]/)[0];
    assert.equal(firstSupportedLanguage(languagesFromAcceptHeader(value)), first === "no" ? "nb" : first);
  }
  for (const value of ["sv-SE,sv;q=0.9,en;q=0.8", "*", "zh-CN", "eng", "en;q=0.5"]) {
    assert.equal(ask(value), true, value);
    assert.equal(firstSupportedLanguage(languagesFromAcceptHeader(value)) ?? "en", "en", value);
  }
  for (const value of ["en;q=0.5,nb", "xx,ar", "sv,NB;q=0.5", "es_ES", "ES", "da,no;q=0.8,en;q=0.5"]) assert.equal(ask(value), false, value);
});

test("every kept pattern is a page this site has", () => {
  const app = new URL("../app/", import.meta.url);
  for (const { source } of PUBLIC_PAGES) {
    if (source.includes(":lang")) continue;
    const folder = source.replace("/:slug?", "").replace("/:slug", "").slice(1);
    const url = new URL(folder ? `${folder}/` : "./", app);
    assert.ok(existsSync(url), source);
    if (source.includes(":slug")) assert.ok(readdirSync(url).some((name) => name.startsWith("[")), source);
  }
});

test("after a deploy each page is opened in the languages its readers have", () => {
  const site = "https://zavqera.com";
  assert.equal(visits([site]).length, 6);
  assert.deepEqual(visits([`${site}/ar/guides/x`]).map(([, language]) => language), ["en", "ar"]);
  assert.deepEqual(visits([`${site}/guides/x`]), [[`${site}/guides/x`, "en"]]);
});
