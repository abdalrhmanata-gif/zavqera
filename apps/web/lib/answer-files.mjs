import TidyParser from "./tidy-parser.mjs";
import { core, files } from "./answer-files-core.mjs";

// /copilot-to-pdf-word-excel: an answer in, a file out, all in the reader's
// browser. English only, like the other tools for one need; every word is here.

export const ANSWER_FILES_PATH = "/copilot-to-pdf-word-excel";

export const ANSWER_FILES = {
  metaTitle: "Save a Copilot answer as PDF, Word or Excel, free",
  metaDescription: "Paste an answer from Microsoft Copilot and save it as a PDF, a Word document or an Excel sheet, with its headings, lists and tables. No account, nothing to install.",
  eyebrow: "Free tool, no account",
  title: "Save a Copilot answer as PDF, Word or Excel",
  lead: "Copy the answer in Copilot, paste it here and press the file you want. Headings, lists, tables and links stay as they are.",
  input: "1. Paste the answer here",
  placeholder: "In Copilot, press the copy button under the answer (two small sheets). Then paste here.",
  example: "Try an example",
  exampleText: "## Coffee machines for a small shop\n\nThree options, from simple to **serious**.\n\n| Machine | Price | Good for |\n|---|---|---|\n| Capsule | 150 | A waiting room |\n| Bean to cup | 900 | Up to 40 cups a day |\n| Espresso, two boilers | 2,200 | A counter with a barista |\n\n### What to do next\n\n1. Count the cups you sell in a week\n   - separate mornings and afternoons\n2. Measure the counter\n3. Ask two suppliers for a price with service",
  output: "2. Check it, then save",
  empty: "Your answer appears here, the way it will look in the file.",
  clear: "Start again",
  pdf: "Save as PDF",
  word: "Save as Word",
  excel: "Save as Excel",
  pdfHint: "Your browser's print window opens. Choose “Save as PDF” there.",
  saved: "Saved. Look in your downloads.",
  failed: "The file could not be made in this browser. Copy the answer again, or try another browser.",
  credit: "End the file with a small “Made with ZAVQERA” line",
  privacy: "The file is made in this browser. Your text is not sent to ZAVQERA or anyone else.",
  steps: "This answer has {n} steps. Want a list you can tick together? This sends the steps to ZAVQERA.",
  stepsLink: "Open them as a checklist",
  ownTitle: "Can Copilot do this by itself?",
  own: [
    "Partly. We looked on 30 December 2026, on copilot.com with a free Microsoft account. Press the three dots under an answer, then Export to. The only choice there was Word.",
    "There was no PDF or Excel in that menu. Copilot differs between work accounts, paid plans and the Windows app, so look in your own menu first: if it has what you need, use it.",
  ],
  compareColumns: ["", "Copilot's own menu (free account)", "This page"],
  compare: [
    ["PDF", "No", "Yes"],
    ["Word", "Yes", "Yes, saved on your own device"],
    ["Excel", "No", "Yes, each table on its own sheet"],
    ["Edit before saving", "In Pages or in Word", "Yes, in the box above"],
    ["Whole chat at once", "We saw no button for it", "No: paste the answers one below the other"],
  ],
  getsTitle: "What you get",
  gets: [
    ["PDF", "Real text you can search and copy, not a picture."],
    ["Word", "Headings, lists, tables, links and code you can keep editing."],
    ["Excel", "Each table on a sheet of its own, with numbers Excel can add up. A plan becomes rows with owner, due date and done."],
  ],
  extensionTitle: "Do this often?",
  extensionText: "The free ZAVQERA extension for Chrome and Edge puts these buttons under every Copilot answer, and saves a whole chat too.",
  extensionLink: "See the extension",
  questionsTitle: "Questions",
  questions: [
    ["Does it work on a phone?", "Yes. Copy the answer in the Copilot app or the browser and paste it here. On an iPhone, choose Share in the print window to save the PDF."],
    ["The table came out as plain text.", "Use the copy button under the answer instead of selecting the text with the mouse. In the box a table is written with | between the columns: keep those when you change a word."],
    ["Are pictures included?", "No. Text, headings, lists, tables, links and code are. Pictures and charts are not."],
    ["Does it work with ChatGPT, Claude or Gemini?", "Yes, with an answer copied from any of them."],
    ["Do you keep my text?", "No. It never leaves your browser, unless you press “Open them as a checklist”. We count that a file was saved, not what was in it."],
  ],
  trademark: "Microsoft, Copilot, Word and Excel are trademarks of Microsoft. ZAVQERA is not affiliated with Microsoft, OpenAI, Anthropic or Google.",
};

const RAISED = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻", n: "ⁿ" };
const LOWERED = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉" };
const shift = (text, signs) => ([...text].every((sign) => signs[sign]) ? [...text].map((sign) => signs[sign]).join("") : text);

function toRuns(runs) {
  return runs.flatMap((run) => {
    const text = run.sup ? shift(run.text, RAISED) : run.sub ? shift(run.text, LOWERED) : run.text;
    const look = { b: Boolean(run.bold), i: Boolean(run.italic), c: Boolean(run.code), a: /^https?:/.test(run.link || "") ? run.link : "" };
    return text.split("\n").flatMap((part, index) => [...(index ? [{ t: "", br: true }] : []), ...(part ? [{ t: part, ...look }] : [])]);
  });
}

/** The answer's text, with or without Markdown marks, as the parts of a document. */
export function blocksOfText(text) {
  return TidyParser.parseLines(String(text).replace(/\r\n?/g, "\n").split("\n")).flatMap((block) => {
    if (block.type === "blank") return [];
    if (block.type === "rule") return [{ type: "hr" }];
    if (block.type === "code") return block.text.trim() ? [{ type: "code", text: block.text }] : [];
    if (block.type === "table") return [{ type: "table", rows: block.rows.map((row) => row.map(toRuns)) }];
    const runs = toRuns(block.runs);
    if (!core.plain(runs)) return [];
    if (block.type === "heading") return [{ type: "h", level: block.level, runs }];
    if (block.type === "item") return [{ type: "li", depth: block.level, mark: block.ticked === null ? (block.ordered ? `${block.number}.` : "•") : block.ticked ? "☑" : "☐", runs }];
    return [{ type: "p", depth: block.type === "quote" ? 1 : block.level || 0, runs }];
  });
}

const shaped = (blocks) => blocks.filter((block) => block.type !== "p").length;

/**
 * What was pasted, as the parts of a document. A copy button puts two copies
 * on the clipboard, one with its looks and one as text; the one that kept
 * more headings, lists and tables is used. `page` is the first, as a document
 * that was parsed but never shown.
 */
export function blocksOfPaste(page, text) {
  const plain = blocksOfText(text);
  const styled = page ? core.answerToBlocks(page) : [];
  return styled.length && shaped(styled) >= shaped(plain) ? styled : plain;
}

/** Text that would read as marks gets a backslash; ordinary text stays as it is. */
function quoted(text) {
  return TidyParser.plain(TidyParser.inline(text).runs) === text ? text : text.replace(/[\\`*_$~<>]|(?<=\])\(/g, "\\$&");
}
function textOfRuns(runs, cell = false) {
  return runs.map((run) => {
    if (run.br) return "<br>";
    const [, before, words, after] = /^(\s*)([^]*?)(\s*)$/.exec(run.t);
    if (!words) return run.t;
    let out = run.c ? `\`${words}\`` : quoted(words);
    if (cell) out = out.replace(/\|/g, "\\|");
    if (run.i) out = `*${out}*`;
    if (run.b) out = `**${out}**`;
    if (run.a) out = `[${out}](${run.a})`;
    return before + out + after;
  }).join("");
}

/**
 * The parts of a document as text with Markdown marks, for the box. A pasted
 * table or link is still there after the reader changes a word.
 */
export function textOfBlocks(blocks) {
  return blocks.map((block, index) => {
    const near = block.type === "li" && blocks[index + 1]?.type === "li" ? "\n" : "\n\n";
    if (block.type === "hr") return `---${near}`;
    if (block.type === "code") return `\`\`\`\n${block.text}\n\`\`\`${near}`;
    if (block.type === "table") {
      const width = Math.max(...block.rows.map((row) => row.length));
      const rows = block.rows.map((row) => `| ${Array.from({ length: width }, (_, at) => textOfRuns(row[at] ?? [], true)).join(" | ")} |`);
      return `${[rows[0], `|${"---|".repeat(width)}`, ...rows.slice(1)].join("\n")}${near}`;
    }
    const words = textOfRuns(block.runs);
    if (block.type === "h") return `${"#".repeat(block.level)} ${words}${near}`;
    if (block.type === "li") return `${"   ".repeat(block.depth)}${{ "•": "-", "☐": "- [ ]", "☑": "- [x]" }[block.mark] ?? block.mark} ${words}${near}`;
    return `${"   ".repeat(block.depth)}${words.replace(/^(#|[-+>]\s|\d+(?=[.)]\s))/, (mark) => (/^\d/.test(mark) ? `${mark}\\` : `\\${mark}`))}${near}`;
  }).join("").trim();
}

/** The document: a title from its first heading or line, and its parts. */
export function documentOf(blocks, credit = true) {
  return { title: core.titleOf(blocks) || "Copilot answer", blocks, credit };
}

/** The bytes and the name of a Word ("docx") or Excel ("xlsx") file. */
export function fileOf(doc, format) {
  const bytes = format === "docx" ? files.docx(doc) : files.xlsx(doc, { step: "Step", owner: "Owner", due: "Due", done: "Done", proof: "Proof" });
  return { bytes, name: files.fileName(doc.title, format), type: `application/vnd.openxmlformats-officedocument.${format === "docx" ? "wordprocessingml.document" : "spreadsheetml.sheet"}` };
}

/** The first-level steps, for the optional checklist. */
export function stepsOf(blocks) {
  const items = blocks.filter((block) => block.type === "li" && block.depth === 0 && block.mark !== "☑");
  const numbered = items.filter((block) => /^\d/.test(block.mark));
  return (numbered.length > 2 ? numbered : items).map((block) => core.plain(block.runs).replace(/\s+/g, " ")).filter(Boolean).slice(0, 40);
}

export const isRtl = (text) => files.isRtl(text);
export const plain = (runs) => core.plain(runs);
export const CREDIT_LINE = files.CREDIT;
export const CREDIT_LINK = `${files.HOME}pdf`;
