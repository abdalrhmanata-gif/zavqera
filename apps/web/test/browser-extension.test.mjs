import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { crc32 } from "node:zlib";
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

function loadFiles() {
  const sandbox = { TextEncoder, btoa, Uint8Array, Math, globalThis: {} };
  sandbox.self = sandbox;
  for (const file of ["core.js", "files.js"]) vm.runInNewContext(readFileSync(join(src, file), "utf8"), sandbox);
  return sandbox.ZavqeraFiles;
}

/** The files inside a zip that is stored without compression. */
function unzip(bytes) {
  const buffer = Buffer.from(bytes);
  const files = {};
  let at = 0;
  while (buffer.readUInt32LE(at) === 0x04034b50) {
    const size = buffer.readUInt32LE(at + 18);
    const nameLength = buffer.readUInt16LE(at + 26);
    const name = buffer.toString("utf8", at + 30, at + 30 + nameLength);
    const data = buffer.subarray(at + 30 + nameLength, at + 30 + nameLength + size);
    assert.equal(buffer.readUInt32LE(at + 14), crc32(data), `${name} checksum`);
    files[name] = data.toString("utf8");
    at += 30 + nameLength + size;
  }
  assert.equal(buffer.readUInt32LE(at), 0x02014b50);
  return files;
}

test("the extension asks for no more than it uses", () => {
  assert.equal(manifest.manifest_version, 3);
  assert.deepEqual([...manifest.permissions].sort(), ["activeTab", "contextMenus", "scripting"]);
  assert.equal(manifest.host_permissions, undefined);
  const hosts = manifest.content_scripts.flatMap((script) => script.matches).sort();
  assert.deepEqual(hosts, ["https://chat.openai.com/*", "https://chatgpt.com/*", "https://claude.ai/*", "https://copilot.com/*", "https://gemini.google.com/*"]);
});

test("every message exists in every language, within the store's limits", () => {
  const languages = readdirSync(join(src, "_locales"));
  assert.equal(languages.length, 52);
  for (const main of ["ar", "de", "en", "es", "fr", "nb"]) assert.ok(languages.includes(main), main);
  const keys = Object.keys(JSON.parse(readFileSync(join(src, "_locales", "en", "messages.json"), "utf8"))).sort();
  for (const language of languages) {
    const messages = JSON.parse(readFileSync(join(src, "_locales", language, "messages.json"), "utf8"));
    assert.deepEqual(Object.keys(messages).sort(), keys, language);
    assert.ok(messages.extName.message.length <= 75, `${language} name`);
    assert.ok(messages.extDescription.message.length <= 132, `${language} description`);
    assert.match(messages.saveAs.message, /\$1/, `${language} save as`);
    for (const name of ["PDF", "Word", "Excel", "ChatGPT", "Copilot"]) assert.ok(messages.extName.message.includes(name), `${language} name: ${name}`);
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
  assert.equal(core.sourceOf("copilot.com"), "copilot");
  assert.equal(core.sourceOf("notcopilot.com"), "web");
  assert.equal(core.sourceOf("example.com"), "web");
  assert.ok(core.encodeText("x".repeat(20000)).length < 11000);
});

const text = (t, look = {}) => [{ t, ...look }];
const words = { step: "Step", owner: "Owner", due: "Due", done: "Done", proof: "Proof" };
const doc = { title: "Open a café", blocks: [
  { type: "p", runs: [{ t: "Read " }, { t: "this", b: true }, { t: " & ", c: true }, { t: "that", a: "https://example.com/?a=1&b=2" }], depth: 0 },
  { type: "li", mark: "1.", depth: 0, runs: text("Write a <budget>\u0001") },
  { type: "li", mark: "•", depth: 1, runs: text("اكتب الميزانية") },
  { type: "table", rows: [[text("Item"), text("Cost")], [text("Rent"), text("1,250")], [text("Code"), text("007")]] },
] };

test("the Word file holds the text, its look and its links", () => {
  const files = unzip(loadFiles().docx(doc));
  assert.ok(files["[Content_Types].xml"] && files["_rels/.rels"] && files["word/styles.xml"]);
  const body = files["word/document.xml"];
  assert.match(body, /Write a &lt;budget&gt;</);
  assert.doesNotMatch(body, /\u0001/);
  assert.match(body, /<w:bidi\/>[^]*?اكتب الميزانية/);
  assert.match(body, /Made with ZAVQERA/);
  assert.match(files["word/_rels/document.xml.rels"], /https:\/\/example\.com\/\?a=1&amp;b=2/);
});

test("the Excel file is a task sheet, with each table on a sheet of its own", () => {
  const files = unzip(loadFiles().xlsx(doc, words));
  assert.match(files["xl/workbook.xml"], /name="Step"[^]*name="Table"/);
  assert.match(files["xl/worksheets/sheet1.xml"], /Owner[^]*Due[^]*Proof[^]*Write a &lt;budget&gt;/);
  assert.match(files["xl/worksheets/sheet2.xml"], /<v>1250<\/v>/);
  assert.match(files["xl/worksheets/sheet2.xml"], />007</);
});

test("two tables, or a step word that Excel forbids, still give valid sheet names", () => {
  const twice = { title: "", blocks: [doc.blocks[1], doc.blocks[3], doc.blocks[3]] };
  const book = unzip(loadFiles().xlsx(twice, { ...words, step: "Table 1" }))["xl/workbook.xml"];
  const names = [...book.matchAll(/name="([^"]+)"/g)].map((match) => match[1].toLowerCase());
  assert.equal(new Set(names).size, 3);
});

test("a file name is safe on every computer", () => {
  const { fileName } = loadFiles();
  assert.equal(fileName('Plan: "A/B" <new>?', "docx"), "Plan A B new.docx");
  assert.equal(fileName("", "xlsx"), "AI answer.xlsx");
  assert.equal(fileName("خطة المقهى", "docx"), "خطة المقهى.docx");
});

test("the buttons know the shape ChatGPT has had since December 2026", () => {
  const content = readFileSync(join(src, "content.js"), "utf8");
  // Without it, version 1.0.0 showed no button in ChatGPT at all.
  assert.match(content, /\[data-chatgpt-assistant-response\] \[data-response-body\]/);
  assert.match(content, /\[data-user-message-bubble\]/);
});
