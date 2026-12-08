import { test } from "node:test";
import assert from "node:assert/strict";
import { CHROME_STORE_URL, CHROME_REVIEWS_URL, REVIEW_AFTER_USES, shouldAskForReview, shouldOfferExtension } from "../lib/extension.mjs";

const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
const EDGE = CHROME + " Edg/140.0.0.0";

test("the Chrome store link is the live listing", () => {
  assert.equal(CHROME_STORE_URL, "https://chromewebstore.google.com/detail/ljhcgepihnadgoihfacefknmcoonencn");
  assert.equal(CHROME_REVIEWS_URL, `${CHROME_STORE_URL}/reviews`);
});

test("the extension is offered only where it can be installed, and only until dismissed", () => {
  assert.equal(shouldOfferExtension({ userAgent: CHROME }), true);
  assert.equal(shouldOfferExtension({ userAgent: EDGE }), true);
  assert.equal(shouldOfferExtension({ userAgent: "Mozilla/5.0 (Macintosh) Firefox/130.0" }), false);
  assert.equal(shouldOfferExtension({ userAgent: "Mozilla/5.0 (Macintosh) Version/18.0 Safari/605.1.15" }), false);
  assert.equal(shouldOfferExtension({ userAgent: CHROME.replace("Windows NT 10.0; Win64; x64", "Linux; Android 14") + " Mobile" }), false);
  assert.equal(shouldOfferExtension({ userAgent: CHROME, mobile: true }), false);
  assert.equal(shouldOfferExtension({ userAgent: CHROME, installed: true }), false);
  assert.equal(shouldOfferExtension({ userAgent: CHROME, dismissed: true }), false);
});

test("the review note shows once, only to people who use the extension", () => {
  assert.equal(shouldAskForReview({ installed: true, uses: REVIEW_AFTER_USES }), true);
  assert.equal(shouldAskForReview({ installed: true, uses: REVIEW_AFTER_USES - 1 }), false);
  assert.equal(shouldAskForReview({ installed: false, uses: 10 }), false);
  assert.equal(shouldAskForReview({ installed: true, uses: 10, asked: true }), false);
});

test("Edge users are sent to the Edge Add-ons store, everyone else to Chrome", async () => {
  const { EDGE_STORE_URL, extensionStore, isEdge } = await import("../lib/extension.mjs");
  const chrome = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
  assert.equal(EDGE_STORE_URL, "https://microsoftedge.microsoft.com/addons/detail/anbapenbophbpeedjlfehhjbedmmfglh");
  assert.equal(isEdge(`${chrome} Edg/140.0.0.0`), true);
  assert.equal(extensionStore(`${chrome} Edg/140.0.0.0`).url, EDGE_STORE_URL);
  assert.equal(extensionStore(chrome).url, CHROME_STORE_URL);
  assert.equal(extensionStore(`${chrome} OPR/120.0.0.0`).browser, "chrome");
});
