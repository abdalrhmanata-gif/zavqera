import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import test from "node:test";
import { parsePastedPlan } from "../lib/pasted-plan.mjs";

// The browser extension (apps/extension/src) sends an assistant's answer to
// /try/import after "#". These keep its promises: few permissions, every
// message in every language, and text that arrives intact.

const src = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "extension", "src");
const manifest = JSON.parse(readFileSync(join(src, "manifest.json"), "utf8"));

function loadCore() {
  const sandbox = { TextEncoder, btoa, globalThis: {} };
  sandbox.self = sandbox;
  vm.runInNewContext(readFileSync(join(src, "core.js"), "utf8"), sandbox);
  return sandbox.ZavqeraCore;
}

test("the extension asks for no more than it uses", () => {
  assert.equal(manifest.manifest_version, 3);
  assert.deepEqual([...manifest.permissions].sort(), ["activeTab", "contextMenus", "scripting"]);
  assert.equal(manifest.host_permissions, undefined);
  const hosts = manifest.content_scripts.flatMap((script) => script.matches).sort();
  assert.deepEqual(hosts, ["https://chat.openai.com/*", "https://chatgpt.com/*", "https://claude.ai/*", "https://gemini.google.com/*"]);
});

test("every message exists in every language, within the store's limits", () => {
  const languages = readdirSync(join(src, "_locales"));
  assert.deepEqual(languages.sort(), ["ar", "de", "en", "es", "fr", "nb"]);
  const keys = Object.keys(JSON.parse(readFileSync(join(src, "_locales", "en", "messages.json"), "utf8"))).sort();
  for (const language of languages) {
    const messages = JSON.parse(readFileSync(join(src, "_locales", language, "messages.json"), "utf8"));
    assert.deepEqual(Object.keys(messages).sort(), keys, language);
    assert.ok(messages.extName.message.length <= 75, `${language} name`);
    assert.ok(messages.extDescription.message.length <= 132, `${language} description`);
  }
});

test("an answer arrives at /try/import intact, after #, and reads as the same plan", () => {
  const core = loadCore();
  const answer = "Here is a plan to open a café:\n1. Write a budget\n2. Find a location\n3. Hire a barista";
  const url = core.importUrl(answer, "chatgpt");
  assert.match(url, /^https:\/\/zavqera\.com\/try\/import\?utm_source=extension&utm_medium=chatgpt#t=[A-Za-z0-9_-]+$/);
  const decoded = Buffer.from(url.split("#t=")[1], "base64url").toString("utf8");
  assert.equal(decoded, answer);
  assert.deepEqual(parsePastedPlan(decoded).steps, ["Write a budget", "Find a location", "Hire a barista"]);
  const arabic = core.importUrl("إليك خطة:\n١. اكتب الميزانية\n٢. اختر الموقع", "claude");
  assert.equal(Buffer.from(arabic.split("#t=")[1], "base64url").toString("utf8"), "إليك خطة:\n١. اكتب الميزانية\n٢. اختر الموقع");
});

test("nothing usable opens the empty paste box, and the source is only a label", () => {
  const core = loadCore();
  assert.equal(core.importUrl("ok", "gemini"), "https://zavqera.com/try/import?utm_source=extension&utm_medium=gemini");
  assert.equal(core.sourceOf("chatgpt.com"), "chatgpt");
  assert.equal(core.sourceOf("claude.ai"), "claude");
  assert.equal(core.sourceOf("gemini.google.com"), "gemini");
  assert.equal(core.sourceOf("example.com"), "web");
  assert.ok(core.encodeText("x".repeat(20000)).length < 11000);
});
