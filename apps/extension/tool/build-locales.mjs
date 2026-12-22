// Writes src/_locales from messages.txt: one line for each language.
//   node apps/extension/tool/build-locales.mjs
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const target = join(here, "..", "src", "_locales");
const KEYS = ["extName", "extDescription", "buttonLabel", "saveAs", "wholeChat", "selectedText", "menuTitle", "nothing", "colStep", "colOwner", "colDue", "colDone", "colProof", "you"];

const rows = readFileSync(join(here, "messages.txt"), "utf8").split("\n").filter((line) => line.trim() && !line.startsWith("#"));
rmSync(target, { recursive: true, force: true });
for (const row of rows) {
  const [code, ...texts] = row.split(" | ").map((part) => part.trim());
  if (texts.length !== KEYS.length) throw new Error(`${code}: ${texts.length} texts, ${KEYS.length} expected`);
  if (texts[0].length > 75) throw new Error(`${code}: name is ${texts[0].length} characters`);
  if (texts[1].length > 132) throw new Error(`${code}: description is ${texts[1].length} characters`);
  if (!texts[3].includes("$1")) throw new Error(`${code}: "save as" has no $1`);
  mkdirSync(join(target, code), { recursive: true });
  writeFileSync(join(target, code, "messages.json"), JSON.stringify(Object.fromEntries(KEYS.map((key, index) => [key, { message: texts[index] }])), null, 2) + "\n");
}
console.log(`${rows.length} languages`);
