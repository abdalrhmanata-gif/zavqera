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
      if (/^(BUTTON|SVG|svg|STYLE|SCRIPT|NAV|FORM)$/.test(tag) || node.getAttribute("data-zavqera")) return;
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
      if (BLOCKS.test(tag)) { flush(); childrenOf(node, depth); flush(); return; }
      childrenOf(node, depth);
    }
    function childrenOf(node, depth) {
      for (var child = node.firstChild; child; child = child.nextSibling) walk(child, depth);
    }
    walk(element, 0);
    flush();
    return lines.map(function (line) { return line.replace(/^(\s*(?:\d+\.|-|#+) )\s+/, "$1"); }).join("\n").trim();
  }

  root.ZavqeraCore = { ORIGIN: ORIGIN, MAX_LENGTH: MAX_LENGTH, encodeText: encodeText, isUsable: isUsable, importUrl: importUrl, sourceOf: sourceOf, answerToText: answerToText };
})(typeof self !== "undefined" ? self : globalThis);
