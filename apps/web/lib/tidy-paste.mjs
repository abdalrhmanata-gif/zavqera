import TidyParser from "./tidy-parser.mjs";

// /tidy-paste: an AI answer in, a clean document out. The cleaning runs in the
// reader's browser. English only, like the data reports; every word is here.

export const TIDY_PASTE_PATH = "/tidy-paste";

export const TIDY_PASTE = {
  metaTitle: "Paste an AI answer into Google Docs or Word, without the ** and #",
  metaDescription: "Free: turn text from ChatGPT, Claude or Gemini into clean headings, lists, tables and simple formulas, then copy it into Google Docs™ or Word. Nothing is uploaded.",
  eyebrow: "Tidy Paste for AI Answers · free, no account",
  title: "Paste an AI answer. Get a clean document.",
  lead: "AI assistants write marks such as **, # and | that end up in your document. Paste the answer here, then copy it clean into Google Docs™ or Word.",
  input: "Paste the answer",
  placeholder: "## My plan\n1. **First step**: do this\n2. Second step\n\n| Task | Owner |\n|---|---|\n| Lights | Sara |",
  example: "Show an example",
  exampleText: "## Opening the café\n\nHere is a **simple plan** for the *first hour*.\n\n1. **Lights**: switch them on\n   - front room\n   - kitchen\n2. Coffee machine: heat to $93^\\circ$C\n3. Count the till\n\n| Task | Owner | Time |\n|:-----|:-----:|-----:|\n| Lights | Sara | **07:30** |\n| Till | Omar | 07:45 |\n\n- [ ] Unlock the door\n- [x] Alarm off\n\n$$\\text{Margin} = \\frac{price - cost}{price}$$",
  output: "The clean version",
  empty: "The clean version appears here.",
  copy: "Copy the clean version",
  copied: "Copied. Now paste it into your document.",
  copyFailed: "Your browser did not allow the copy. Select the clean version and copy it yourself.",
  privacy: "Cleaning happens in this browser. Your text is not sent to ZAVQERA or anyone else.",
  steps: "This text has {n} steps. Want an owner and a due date on each? This sends the steps to ZAVQERA.",
  stepsLink: "Open them as a checklist",
  cleansTitle: "What it cleans",
  cleansColumns: ["In the answer", "In your document"],
  cleans: [
    ["# Title, ## Section", "Headings"],
    ["**bold**, *italic*, ~~struck~~", "Bold, italic and struck text"],
    ["- item, 1. item, - [ ] task", "Bullets, numbers and boxes to tick, with their levels"],
    ["| a | b |", "A real table"],
    ["$E = mc^2$, \\frac{a}{b}", "Simple formulas as text. A formula that text cannot show, such as a matrix, is left as it was"],
    ["[name](address)", "A link, without the tracking tag ChatGPT adds"],
    ["【4†source】, [cite: 1]", "Nothing: leftover citation marks are taken out"],
    ["```code```", "A box in a typewriter font"],
  ],
  addonTitle: "Tidy Paste for AI Answers, the add-on for Google Docs™",
  addonStatus: "It is not in the Google Workspace Marketplace™ yet: Google still has to review it. The tool above works today.",
  addonText: "The add-on does the same inside your document, also for text you pasted earlier.",
  addonSteps: [
    "Open a document and choose Extensions, Tidy Paste for AI Answers, Tidy the document. To clean only a part, select it and choose Tidy only the selected text.",
    "A sidebar tells you how many places were tidied. Undo in the document brings the old text back.",
    "To look before anything changes, choose Open the sidebar. It shows what it found: headings, lists, tables, formulas and other marks.",
    "You can also paste an answer into the sidebar. It is added clean below your cursor.",
  ],
  addonDataTitle: "What the add-on can see",
  addonData: [
    "Only the document you open it in. It has no access to your other files.",
    "It runs on Google's servers as part of your document. It has no permission to contact any other server, so it cannot send your text to ZAVQERA by itself.",
    "It keeps nothing: no copy of your text, no account and no history.",
    "If you press \"Open them as a checklist\", those steps are sent to ZAVQERA, which shows them as a list. That happens only when you press it.",
  ],
  privacyLink: "Read the privacy policy",
  questionsTitle: "Questions",
  questions: [
    ["Can Google Docs™ do this by itself?", "Partly. It has \"Paste from Markdown\" for text you are about to paste. Tidy Paste also cleans text that is already in the document, and it handles simple formulas and leftover citation marks."],
    ["It changed something it should not have.", "Use Undo in your document. Then write to us and tell us which text it was, so we can correct the rule."],
    ["The add-on says Google refused a button.", "This happens when several Google accounts are signed in to one browser: Google then runs the sidebar's buttons as the wrong account. The commands in the menu work with any number of accounts."],
    ["What happens to bold text and links I already had?", "They stay, and so do your font and colours. A paragraph with a picture in it is never rewritten."],
    ["How do I get help?", "Write to hello@zavqera.com."],
  ],
  trademark: "Google Docs, Google Workspace and Google Workspace Marketplace are trademarks of Google LLC. ZAVQERA is not affiliated with Google, OpenAI, Anthropic or Microsoft.",
};

const escapeHtml = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function runsToHtml(runs) {
  return runs.map((run) => {
    let html = escapeHtml(run.text).replace(/\n/g, "<br>");
    if (run.code) html = `<code style="font-family:'Roboto Mono',Consolas,monospace;background-color:#f1f3f4">${html}</code>`;
    if (run.sup) html = `<sup>${html}</sup>`;
    if (run.sub) html = `<sub>${html}</sub>`;
    if (run.strike) html = `<s>${html}</s>`;
    if (run.italic) html = `<em>${html}</em>`;
    if (run.bold) html = `<strong>${html}</strong>`;
    if (run.link && /^(https?:|mailto:)/.test(run.link)) html = `<a href="${escapeHtml(run.link)}">${html}</a>`;
    return html;
  }).join("");
}
const direction = (text) => (TidyParser.isRtl(text) ? ' dir="rtl"' : "");
const CELL = "border:1px solid #c4c7c5;padding:5px 8px;vertical-align:top";

/** Lists inside lists, from items that only know their level. */
function listToHtml(items) {
  let html = "";
  const open = [];
  for (const item of items) {
    const tag = item.ordered ? "ol" : "ul";
    while (open.length > item.level + 1) html += `</li></${open.pop()}>`;
    if (open.length === item.level + 1) {
      html += "</li>";
      if (open.at(-1) !== tag) { html += `</${open.pop()}>`; }
    }
    if (open.length < item.level + 1) {
      const from = item.ordered && item.level === 0 && item.number > 1 ? ` start="${item.number}"` : "";
      html += `<${tag}${from}${direction(TidyParser.plain(item.runs))}>`;
      open.push(tag);
    }
    html += `<li${item.ticked === null ? ">" : ` style="list-style-type:none">${item.ticked ? "☑ " : "☐ "}`}${runsToHtml(item.runs)}`;
  }
  while (open.length) html += `</li></${open.pop()}>`;
  return html;
}

/** Text from an assistant as clean HTML. Every character of it is escaped. */
export function tidyToHtml(text) {
  const blocks = TidyParser.parseLines(String(text).replace(/\r\n?/g, "\n").split("\n")).filter((block) => block.type !== "blank");
  let html = "";
  for (let at = 0; at < blocks.length; at += 1) {
    const block = blocks[at];
    if (block.type === "item") {
      let end = at;
      while (blocks[end + 1]?.type === "item") end += 1;
      html += listToHtml(blocks.slice(at, end + 1));
      at = end;
    } else if (block.type === "heading") html += `<h${block.level}${direction(TidyParser.plain(block.runs))}>${runsToHtml(block.runs)}</h${block.level}>`;
    else if (block.type === "rule") html += "<hr>";
    else if (block.type === "code") html += `<pre style="font-family:'Roboto Mono',Consolas,monospace;background-color:#f1f3f4;padding:8px">${escapeHtml(block.text)}</pre>`;
    else if (block.type === "table") {
      html += `<table style="border-collapse:collapse">${block.rows.map((row, down) => `<tr>${row.map((runs, column) => {
        const tag = down ? "td" : "th";
        return `<${tag} style="${CELL}${down ? "" : ";background-color:#f1f3f4"}${block.align[column] ? `;text-align:${block.align[column]}` : ""}"${direction(TidyParser.plain(runs))}>${runsToHtml(runs)}</${tag}>`;
      }).join("")}</tr>`).join("")}</table>`;
    } else if (block.type === "quote") html += `<blockquote${direction(TidyParser.plain(block.runs))}>${runsToHtml(block.runs)}</blockquote>`;
    else html += `<p${block.type === "formula" ? ' style="text-align:center"' : ""}${direction(TidyParser.plain(block.runs))}>${runsToHtml(block.runs)}</p>`;
  }
  return html;
}

/** The open first-level items, for the optional checklist. */
export function tidySteps(text) {
  return TidyParser.parseLines(String(text).replace(/\r\n?/g, "\n").split("\n"))
    .filter((block) => block.type === "item" && block.level === 0 && block.ticked !== true)
    .map((block) => TidyParser.plain(block.runs).trim()).filter(Boolean).slice(0, 40);
}
