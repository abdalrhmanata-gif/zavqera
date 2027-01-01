// Shared by the content script and the background worker, and loaded by the
// unit tests. No network, no storage: it only builds the address that opens
// ZAVQERA with a piece of text.
//
// The text goes after "#", which a browser never sends to any server. The
// ZAVQERA page reads it, removes it from the address bar, and turns it into
// steps only then.
(function (root) {
  "use strict";

  var ORIGIN = "https://zavqera.com";
  var MAX_LENGTH = 8000;

  /** UTF-8 text as base64url, without padding. */
  function encodeText(text) {
    var bytes = new TextEncoder().encode(String(text).slice(0, MAX_LENGTH));
    var binary = "";
    for (var i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  /** Text that is worth turning into steps: two lines, or one long line. */
  function isUsable(text) {
    var value = String(text || "").trim();
    if (value.length < 12) return false;
    return value.split(/\n/).filter(function (line) { return line.trim(); }).length >= 2 || value.length >= 60;
  }

  /** The address that opens ZAVQERA with this text, or the empty paste box. */
  function importUrl(text, source) {
    var query = "?utm_source=extension&utm_medium=" + encodeURIComponent(source || "browser");
    var base = ORIGIN + "/try/import" + query;
    return isUsable(text) ? base + "#t=" + encodeText(text) : base;
  }

  /** Which assistant a page belongs to, for the counter only. */
  function sourceOf(hostname) {
    if (/(^|\.)chatgpt\.com$|(^|\.)chat\.openai\.com$/.test(hostname)) return "chatgpt";
    if (/(^|\.)claude\.ai$/.test(hostname)) return "claude";
    if (/(^|\.)gemini\.google\.com$/.test(hostname)) return "gemini";
    if (/(^|\.)copilot\.com$/.test(hostname)) return "copilot";
    return "web";
  }

  var BLOCKS = /^(P|DIV|SECTION|ARTICLE|PRE|BLOCKQUOTE|TABLE|TR|HR|BR)$/;

  /**
   * An answer as plain text that keeps its shape: list items start with
   * "- " or "1. " (indented when nested) and headings with "#". innerText
   * drops list numbers, and with them the difference between the plan and
   * the sentences around it.
   */
  function answerToText(element) {
    var lines = [];
    var current = "";
    // A list marker waiting for its text is kept: "<li><p>text</p></li>"
    // still reads "1. text".
    function flush() {
      if (/^\s*(?:\d+\.|-|#+) ?$/.test(current)) return;
      if (current.trim()) lines.push(current.replace(/\s+$/, ""));
      current = "";
    }
    function walk(node, depth) {
      if (node.nodeType === 3) { current += node.nodeValue.replace(/\s+/g, " "); return; }
      if (node.nodeType !== 1) return;
      var tag = node.tagName;
      if (/^(BUTTON|SVG|svg|STYLE|SCRIPT|NAV|FORM|MAT-ICON|GEM-ICON-BUTTON)$/.test(tag) || node.getAttribute("data-zavqera") || node.classList.contains("sr-only") || node.classList.contains("cdk-visually-hidden")) return;
      if (/^H[1-6]$/.test(tag)) { flush(); current = "#".repeat(Number(tag[1])) + " "; childrenOf(node, depth); flush(); return; }
      if (tag === "UL" || tag === "OL") {
        flush();
        var index = 0;
        for (var child = node.firstElementChild; child; child = child.nextElementSibling) {
          if (child.tagName !== "LI") { walk(child, depth); continue; }
          index += 1;
          flush();
          current = "   ".repeat(depth) + (tag === "OL" ? index + ". " : "- ");
          childrenOf(child, depth + 1);
          flush();
          current = "";
        }
        return;
      }
      var code = copilotCode(node);
      if (code !== null) { flush(); code.split("\n").forEach(function (line) { if (line.trim()) lines.push(line); }); return; }
      if (BLOCKS.test(tag)) { flush(); childrenOf(node, depth); flush(); return; }
      childrenOf(node, depth);
      if (tag === "TD" || tag === "TH") current += " ";
    }
    function childrenOf(node, depth) {
      for (var child = node.firstChild; child; child = child.nextSibling) walk(child, depth);
    }
    walk(element, 0);
    flush();
    return lines.map(function (line) { return line.replace(/^(\s*(?:\d+\.|-|#+) )\s+/, "$1"); }).join("\n").trim();
  }

  /** Runs of the same look are joined, and the edges trimmed. */
  function tidy(runs) {
    var out = [];
    runs.forEach(function (run) {
      var last = out[out.length - 1];
      if (last && !last.br && !run.br && last.b === run.b && last.i === run.i && last.c === run.c && last.a === run.a) last.t += run.t;
      else out.push({ t: run.t, b: run.b, i: run.i, c: run.c, a: run.a, br: run.br });
    });
    out.forEach(function (run, index) {
      if (run.br || run.c) return;
      run.t = run.t.replace(/\s+/g, " ");
      if (index === 0 || out[index - 1].br || /\s$/.test(out[index - 1].t)) run.t = run.t.replace(/^\s+/, "");
      if (index === out.length - 1 || out[index + 1].br) run.t = run.t.replace(/\s+$/, "");
    });
    return out.filter(function (run) { return run.br || run.t; });
  }

  function plain(runs) {
    return runs.map(function (run) { return run.br ? "\n" : run.t; }).join("").trim();
  }

  /**
   * Copilot draws code in an editor of its own and keeps the text of it in a
   * hidden span just before. The box around both, or null for anything else.
   */
  function copilotCode(node) {
    if (node.tagName !== "DIV" || !node.querySelector) return null;
    var text = node.firstElementChild;
    if (!text || text.tagName !== "SPAN" || !text.nextElementSibling || !text.nextElementSibling.querySelector("[data-virtualized-code-find-root]")) return null;
    return text.textContent.replace(/\n+$/, "");
  }

  /** Code keeps its lines; the "Copy code" bar above it is left out. */
  function codeText(pre) {
    var lines = pre.querySelectorAll(".cm-line");
    if (lines.length) {
      // A code editor leaves out lines that are far off the screen. The gap
      // is marked, so that missing code is never mistaken for all of it.
      var out = [];
      Array.prototype.forEach.call(pre.querySelectorAll(".cm-line, .cm-gap"), function (line) { out.push(line.classList.contains("cm-gap") ? "[…]" : line.textContent); });
      return out.join("\n");
    }
    return ((pre.querySelector("code") || pre).textContent || "").replace(/\n+$/, "");
  }

  /** Bold, italic and code, also where a site draws them with plain spans. */
  function lookOf(node, tag, look) {
    var next = { b: look.b || tag === "STRONG" || tag === "B" || node.hasAttribute("data-d-default-strong"), i: look.i || tag === "EM" || tag === "I", c: look.c || tag === "CODE", a: look.a };
    if (tag === "SPAN" && node.isConnected && typeof getComputedStyle === "function") {
      var style = getComputedStyle(node);
      if (Number(style.fontWeight) >= 600) next.b = true;
      if (style.fontStyle === "italic") next.i = true;
      if (/monospace/i.test(style.fontFamily)) next.c = true;
    }
    if (tag === "A" && /^https?:/i.test(node.getAttribute("href") || "")) next.a = node.getAttribute("href");
    return next;
  }

  /**
   * An answer as blocks, for the PDF, Word and Excel files: headings,
   * paragraphs, list items, code and tables, with bold, italic and links.
   */
  function answerToBlocks(element) {
    var blocks = [];
    var runs = [];
    var holder = null; // the list item or heading that the next text belongs to
    function flush() {
      var text = tidy(runs);
      runs = [];
      if (!plain(text)) return;
      if (holder && !holder.used) { holder.used = true; holder.block.runs = text; blocks.push(holder.block); return; }
      blocks.push(holder && holder.block.type === "li" ? { type: "p", runs: text, depth: holder.block.depth + 1 } : { type: "p", runs: text, depth: 0 });
    }
    function within(block, node, depth, look) {
      var before = holder;
      holder = { block: block, used: false };
      childrenOf(node, depth, look);
      flush();
      holder = before;
    }
    function put(text, look) { runs.push({ t: text, b: !!look.b, i: !!look.i, c: !!look.c, a: look.a || "" }); }
    function walk(node, depth, look) {
      if (node.nodeType === 3) { put(node.nodeValue, look); return; }
      if (node.nodeType !== 1) return;
      var tag = node.tagName.toUpperCase();
      if (/^(BUTTON|SVG|STYLE|SCRIPT|NAV|FORM|IMG|CANVAS|VIDEO|AUDIO|MAT-ICON|GEM-ICON-BUTTON)$/.test(tag) || node.getAttribute("data-zavqera")) return;
      // Formulas are drawn twice on the page; their source is kept once.
      if (node.classList && (node.classList.contains("katex") || tag === "MATH")) {
        var tex = node.querySelector("annotation");
        put(tex ? tex.textContent : node.textContent, { c: true });
        return;
      }
      if (node.getAttribute("aria-hidden") === "true" || (node.classList && (node.classList.contains("sr-only") || node.classList.contains("cdk-visually-hidden")))) return;
      if (tag === "BR") { runs.push({ t: "", br: true }); return; }
      if (tag === "HR") { flush(); blocks.push({ type: "hr" }); return; }
      if (/^H[1-6]$/.test(tag)) { flush(); within({ type: "h", level: Number(tag[1]) }, node, depth, {}); return; }
      var drawn = copilotCode(node);
      if (drawn !== null) {
        flush();
        if (drawn.trim()) blocks.push({ type: "code", text: drawn });
        return;
      }
      if (tag === "PRE" || node.hasAttribute("data-code-block") || tag === "CODE-BLOCK") {
        flush();
        var code = codeText(node);
        if (code.trim()) blocks.push({ type: "code", text: code });
        return;
      }
      if (tag === "TABLE") {
        flush();
        var rows = Array.prototype.map.call(node.querySelectorAll("tr"), function (row) {
          return Array.prototype.map.call(row.children, function (cell) {
            var kept = runs;
            runs = [];
            childrenOf(cell, 0, {}, true);
            var text = tidy(runs);
            runs = kept;
            return text;
          });
        }).filter(function (row) { return row.length; });
        if (rows.length) blocks.push({ type: "table", rows: rows });
        return;
      }
      if (tag === "UL" || tag === "OL") {
        flush();
        var number = tag === "OL" ? Number(node.getAttribute("start") || 1) : 0;
        for (var child = node.firstElementChild; child; child = child.nextElementSibling) {
          if (child.tagName !== "LI") { walk(child, depth, {}); flush(); continue; }
          within({ type: "li", mark: tag === "OL" ? number + "." : "•", depth: depth }, child, depth + 1, {});
          number += 1;
        }
        return;
      }
      if (BLOCKS.test(tag)) { flush(); childrenOf(node, depth, look); flush(); return; }
      childrenOf(node, depth, lookOf(node, tag, look));
    }
    // Inside a table cell, paragraphs become line breaks instead of blocks.
    function childrenOf(node, depth, look, cell) {
      for (var child = node.firstChild; child; child = child.nextSibling) {
        if (cell && child.nodeType === 1 && /^(P|DIV|UL|OL|LI)$/.test(child.tagName)) {
          if (runs.length) runs.push({ t: "", br: true });
          childrenOf(child, depth, look, true);
        } else walk(child, depth, look);
      }
    }
    walk(element, 0, {});
    flush();
    return blocks;
  }

  /** The file's title: the first heading, or the first line. */
  function titleOf(blocks) {
    var first = blocks.filter(function (block) { return block.type === "h"; })[0] || blocks.filter(function (block) { return block.runs; })[0];
    var text = first ? plain(first.runs).split("\n")[0].replace(/[:：]\s*$/, "") : "";
    return text.length > 80 ? text.slice(0, 79).trim() + "…" : text;
  }

  root.ZavqeraCore = { answerToBlocks: answerToBlocks, titleOf: titleOf, plain: plain, ORIGIN: ORIGIN, MAX_LENGTH: MAX_LENGTH, encodeText: encodeText, isUsable: isUsable, importUrl: importUrl, sourceOf: sourceOf, answerToText: answerToText };
})(typeof self !== "undefined" ? self : globalThis);
