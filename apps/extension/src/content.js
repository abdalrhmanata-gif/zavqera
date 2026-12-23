// Adds a quiet row under each finished answer in ChatGPT, Claude and Gemini:
// save it as PDF, Word or Excel, or turn it into a checklist. The files are
// made in this browser. Nothing is read, sent or stored until a button is
// pressed.
(function () {
  "use strict";
  // The toolbar window can add this script to a page that was already open.
  if (self.ZavqeraReady) return;
  self.ZavqeraReady = true;
  var core = self.ZavqeraCore;
  var files = self.ZavqeraFiles;
  var source = core.sourceOf(location.hostname);
  var MARK = "data-zavqera";

  // Each assistant marks its answers differently, and changes it from time
  // to time, so several known shapes are tried. If none match, the
  // right-click menu and the toolbar button still work on any selection.
  var ANSWER_SELECTORS = {
    chatgpt: ["[data-chatgpt-assistant-response] [data-response-body]", '[data-message-author-role="assistant"]'],
    claude: [".font-claude-response", ".font-claude-message", '[data-testid="assistant-message"]'],
    gemini: ["model-response message-content", "message-content.model-response-text", ".model-response-text"]
  }[source] || [];

  // What the person wrote, for saving the whole chat.
  var QUESTION_SELECTORS = {
    chatgpt: ["[data-user-message-bubble]", '[data-message-author-role="user"]'],
    claude: ['[data-testid="user-message"]'],
    gemini: ["user-query .query-text", "user-query-content"]
  }[source] || [];
  var NAME = { chatgpt: "ChatGPT", claude: "Claude", gemini: "Gemini" }[source] || "AI";

  /**
   * The first known shape that this page has. Two shapes can be on the page
   * at once, one inside the other, and an answer must get one row, not two.
   */
  function shapeOf(selectors) {
    return selectors.filter(function (selector) { return document.querySelector(selector); })[0] || "";
  }

  function label() {
    return chrome.i18n.getMessage("buttonLabel") || "Turn into checklist";
  }

  /** The page's title without the assistant's name around it. */
  function chatTitle() {
    var title = document.title.replace(/\s*[-–|\\]\s*(ChatGPT|Claude|Gemini|Google Gemini)\s*$/i, "").trim();
    return /^(ChatGPT|Claude|Gemini|Google Gemini)?$/i.test(title) ? "" : title;
  }

  function answerDoc(answer) {
    var blocks = core.answerToBlocks(answer);
    return { title: core.titleOf(blocks) || chatTitle() || NAME, blocks: blocks };
  }

  /** Every question and answer on the page, in order. */
  function chatDoc() {
    var questions = shapeOf(QUESTION_SELECTORS);
    var all = [questions, shapeOf(ANSWER_SELECTORS)].filter(Boolean).join(",");
    var blocks = [];
    var speaker = "";
    var answers = 0;
    if (all) document.querySelectorAll(all).forEach(function (message) {
      if (message.parentElement && message.parentElement.closest(all)) return;
      var part = core.answerToBlocks(message);
      if (!part.length) return;
      var asked = Boolean(questions) && message.matches(questions);
      if (!asked) answers += 1;
      var who = asked ? chrome.i18n.getMessage("you") || "You" : NAME;
      if (who !== speaker) blocks.push({ type: "who", text: who });
      speaker = who;
      blocks = blocks.concat(part);
    });
    // The first question names the chat where the page's own title does not.
    return { title: chatTitle() || core.titleOf(blocks.filter(function (block) { return block.runs; }).slice(0, 1)) || NAME, blocks: blocks, answers: answers };
  }

  chrome.runtime.onMessage.addListener(function (message, sender, reply) {
    if (!message || message.zavqera !== "chat") return;
    reply(chatDoc());
  });

  function fileButton(answer, format, name) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "zavqera-file";
    button.textContent = name;
    button.title = chrome.i18n.getMessage("saveAs", [name]) || name;
    button.setAttribute("aria-label", button.title);
    button.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      files.save(answerDoc(answer), format);
    });
    return button;
  }

  function makeButton(answer) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "zavqera-turn";
    var mark = document.createElement("span");
    mark.className = "zavqera-turn-mark";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = "✓";
    var text = document.createElement("span");
    text.textContent = label();
    button.appendChild(mark);
    button.appendChild(text);
    button.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      var selected = String(window.getSelection() || "");
      var body = selected && answer.contains(window.getSelection().anchorNode) ? selected : (core.answerToText(answer) || answer.innerText);
      window.open(core.importUrl(body, source), "_blank", "noopener");
    });
    var row = document.createElement("div");
    row.className = "zavqera-turn-row";
    row.setAttribute(MARK, "button");
    row.appendChild(button);
    row.appendChild(fileButton(answer, "pdf", "PDF"));
    row.appendChild(fileButton(answer, "docx", "Word"));
    row.appendChild(fileButton(answer, "xlsx", "Excel"));
    return row;
  }

  /**
   * Gemini centres each paragraph inside an answer as wide as the window, so
   * the row would sit at the window's edge. It takes the paragraph's width.
   */
  function lineUp(row, answer) {
    var text = answer.querySelector("p, h1, h2, h3, h4, ul, ol");
    if (!text) return;
    var width = getComputedStyle(text).maxWidth;
    if (!/px$/.test(width) || Math.abs(text.getBoundingClientRect().left - row.getBoundingClientRect().left) < 8) return;
    row.style.maxWidth = width;
    row.style.marginInline = "auto";
  }

  function decorate() {
    [shapeOf(ANSWER_SELECTORS)].filter(Boolean).forEach(function (selector) {
      document.querySelectorAll(selector).forEach(function (answer) {
        if (answer.closest("[" + MARK + "]")) return;
        // Only answers with more than a sentence or two, and not while the
        // answer is still being written.
        if (answer.closest('[data-is-streaming="true"]')) return;
        if (!core.isUsable(answer.innerText)) return;
        var next = answer.nextElementSibling;
        if (next && next.getAttribute(MARK) === "button") return;
        var row = makeButton(answer);
        answer.insertAdjacentElement("afterend", row);
        lineUp(row, answer);
      });
    });
  }

  var timer = null;
  function soon() {
    if (timer) clearTimeout(timer);
    // Waits for the page to stop changing, so a button appears once the
    // answer is complete rather than flickering while it streams.
    timer = setTimeout(decorate, 1200);
  }

  new MutationObserver(function (records) {
    for (var i = 0; i < records.length; i += 1) {
      var target = records[i].target;
      if (target && target.nodeType === 1 && target.closest && target.closest("[" + MARK + "]")) continue;
      soon();
      return;
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
  soon();
})();
