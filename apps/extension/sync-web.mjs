// The page /copilot-to-pdf-word-excel makes its files with the extension's own
// code. Run this after a change to src/core.js or src/files.js; a test checks
// that they are equal. Files made on the page link back to the page.
import { readFileSync, writeFileSync } from "node:fs";
const read = (name) => readFileSync(new URL(`./src/${name}`, import.meta.url), "utf8").trimEnd().replace(/\}\)\(typeof self[^\n]*\);$/, "})(root);");
export function asModule() {
  const files = read("files.js").replace("https://zavqera.com/extension?utm_source=extension-file", "https://zavqera.com/copilot-to-pdf-word-excel?utm_source=answer-file");
  return `// Made from apps/extension/src/core.js and files.js by sync-web.mjs. Change them there.\nconst root = {};\n${read("core.js")}\n${files}\nexport const core = root.ZavqeraCore;\nexport const files = root.ZavqeraFiles;\n`;
}
if (process.argv[1]?.endsWith("sync-web.mjs")) writeFileSync(new URL("../web/lib/answer-files-core.mjs", import.meta.url), asModule());
