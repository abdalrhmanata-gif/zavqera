import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { LINK_SOURCES, isAutomatedVisit, normaliseLinkSource } from "../lib/metrics-routes.mjs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36";

test("crawlers and test tools are not visitors", () => {
  // The first four were seen in the site's own logs on 21 December 2026.
  for (const name of [
    `${CHROME} (compatible; meta-webindexer/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler))`,
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36 (Stripebot/1.0; +https://docs.stripe.com/stripebot-crawler)",
    "Mozilla/5.0 (Linux; Android 7.0; Moto G (4)) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/98.0.4695.0 Mobile Safari/537.36 Chrome-Lighthouse",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Claude/19.39161.4 Chrome/156.0.8078.129 Safari/537.36 MSIX",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/156.0.8078.80 Safari/537.36",
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
    "Mozilla/5.0 (compatible; Baiduspider/2.0; +http://www.baidu.com/search/spider.html)",
    "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
    "curl/8.5.0", "Zapier", "", null, undefined,
  ]) assert.equal(isAutomatedVisit(name), true, String(name));
});

test("people are still counted, in ordinary browsers and inside apps", () => {
  for (const name of [
    CHROME,
    `${CHROME} Edg/159.0.0.0`,
    "Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1",
    "Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:145.0) Gecko/20100101 Firefox/145.0",
    "Mozilla/5.0 (Linux; Android 16; SM-S931B) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/159.0.0.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/540.0.0.0;]",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [LinkedInApp]/9.31",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [Pinterest/iOS]",
    // A phone brand with "bot" in its name is not a bot.
    "Mozilla/5.0 (Linux; Android 11; CUBOT KINGKONG 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36",
  ]) assert.equal(isAutomatedVisit(name), false, name);
});

test("a link's source is stored only under a known name", () => {
  assert.equal(normaliseLinkSource("pinterest"), "utm.pinterest");
  assert.equal(normaliseLinkSource("Proof_Report"), "utm.proof-report");
  assert.equal(normaliseLinkSource("chatgpt.com"), "utm.chatgpt");
  for (const value of ["", null, undefined, "someone@example.com", "abdul", "x".repeat(200), "../app"]) {
    assert.equal(normaliseLinkSource(value), null, String(value));
  }
  // The database turns any other character into "direct" without a word.
  for (const name of LINK_SOURCES) assert.match(normaliseLinkSource(name), /^utm\.[a-z0-9-]+$/);
});

test("every source our own links carry is one the counter knows", () => {
  const files = [
    "components/done-step-form.tsx", "app/share/m/[id]/page.tsx", "app/proof/[token]/page.tsx", "lib/share-links.mjs",
    "lib/checklist-sheet.mjs", "lib/step-owner-email.mjs", "lib/checklist-pins.mjs", "../extension/src/core.js",
    "tool/open-data/export_promises.mjs",
  ];
  for (const file of files) {
    const used = [...read(file).matchAll(/utm_source=([A-Za-z0-9_.-]+)/g)].map((match) => match[1]);
    assert.ok(used.length, `${file} no longer carries a source`);
    for (const source of used) assert.ok(normaliseLinkSource(source), `${file}: ${source}`);
  }
});

test("only the first page of a visit carries where it came from", () => {
  const beacon = read("components/page-metrics.tsx");
  assert.match(beacon, /if \(landing && landing\.path !== window\.location\.pathname\) landing = null;/);
  assert.match(beacon, /referrer: landing \? landing\.referrer : window\.location\.origin/);
});

test("visits from the New Year's Resolutions plugin in ChatGPT are counted by name", () => {
  // Every link in that plugin's skill carries this name; a rename here would
  // send its visitors back to "direct".
  assert.equal(normaliseLinkSource("resolutions-plugin"), "utm.resolutions-plugin");
  assert.equal(normaliseLinkSource("wordpress"), "utm.wordpress");
});
