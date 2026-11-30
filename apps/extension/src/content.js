// Adds one quiet button under each finished answer in ChatGPT, Claude and
// Gemini: "Turn into checklist". Pressing it opens ZAVQERA in a new tab with
// that answer. Nothing is read, sent or stored until the button is pressed.
(function () {
  "use strict";
  var core = self.ZavqeraCore;
  var source = core.sourceOf(location.hostname);
  var MARK = "data-zavqera";

  // Each assistant marks its answers differently, and changes it from time
  // to time, so several known shapes are tried. If none match, the
  // right-click menu and the toolbar button still work on any selection.
  var ANSWER_SELECTORS = {
    chatgpt: ['[data-message-author-role="assistant"]'],
    claude: [".font-claude-response", ".font-claude-message", '[data-testid="assistant-message"]'],
    gemini: ["model-response message-content", "message-content.model-response-text", ".model-response-text"]
  }[source] || [];

  function label() {
    return chrome.i18n.getMessage("buttonLabel") || "Turn into checklist";
  }

  function makeButton(answer) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "zavqera-turn";
    button.title = chrome.i18n.getMessage("buttonTitle") || "";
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
    return row;
  }

  function decorate() {
    ANSWER_SELECTORS.forEach(function (selector) {
      document.querySelectorAll(selector).forEach(function (answer) {
        if (answer.closest("[" + MARK + "]")) return;
        // Only answers with more than a sentence or two, and not while the
        // answer is still being written.
        if (answer.closest('[data-is-streaming="true"]')) return;
        if (!core.isUsable(answer.innerText)) return;
        var next = answer.nextElementSibling;
        if (next && next.getAttribute(MARK) === "button") return;
        answer.insertAdjacentElement("afterend", makeButton(answer));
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
