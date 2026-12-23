// The page /tidy-paste cleans text with the same rules as the add-on. Run
// this after a change to src/Parser.js; a test checks that they are equal.
import { readFileSync, writeFileSync } from "node:fs";
const source = readFileSync(new URL("./src/Parser.js", import.meta.url), "utf8");
export const asModule = (text) => `// Made from apps/docs-addon/src/Parser.js by sync-parser.mjs. Change it there.\n${text.replace(/\nif \(typeof module !== 'undefined'\)[^\n]*\n$/, "\nexport default TidyParser;\n")}`;
if (process.argv[1]?.endsWith("sync-parser.mjs")) writeFileSync(new URL("../web/lib/tidy-parser.mjs", import.meta.url), asModule(source));
