// Writes src/_locales from tool/messages.txt.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const NAME = "Shared List Mover for Microsoft To Do";
const NEEDED = ["extDescription", "button", "close", "reading", "noList", "empty", "count", "missing", "more", "move", "next", "copy", "copied", "notCopied", "save", "stays"];

const languages = {};
let words;
for (const line of readFileSync(join(here, "messages.txt"), "utf8").split("\n")) {
  const opened = /^## (\S+) (\S+)$/.exec(line);
  if (opened) words = languages[opened[1]] = { extName: NAME, path: opened[2] };
  else if (line.trim() && !line.startsWith("#")) {
    const at = line.indexOf(" = ");
    words[line.slice(0, at)] = line.slice(at + 3).trim();
  }
}
rmSync(join(here, "../src/_locales"), { recursive: true, force: true });
for (const [language, all] of Object.entries(languages)) {
  for (const key of NEEDED) if (!all[key]) throw new Error(`${language}: ${key} is missing`);
  for (const key of ["count", "missing", "more"]) if (!all[key].includes("$1")) throw new Error(`${language}: ${key} has no $1`);
  if (Object.keys(all).length !== NEEDED.length + 2) throw new Error(`${language}: a key too many`);
  if ([...all.extDescription].length > 132) throw new Error(`${language}: the summary has ${[...all.extDescription].length} letters`);
  mkdirSync(join(here, "../src/_locales", language), { recursive: true });
  writeFileSync(join(here, "../src/_locales", language, "messages.json"), `${JSON.stringify(Object.fromEntries(Object.entries(all).map(([key, message]) => [key, { message }])), null, 2)}\n`);
}
console.log(Object.keys(languages).join(" "));
