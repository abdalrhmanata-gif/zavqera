// The toolbar window: save the whole chat, or the text that is selected on
// any page. The page is read when this window opens, because the person
// pressed the toolbar button on it, and only then.
(function () {
  "use strict";
  var core = self.ZavqeraCore;
  var files = self.ZavqeraFiles;
  var main = document.getElementById("main");
  document.documentElement.lang = chrome.i18n.getUILanguage();
  document.documentElement.dir = chrome.i18n.getMessage("@@bidi_dir");

  function button(text, title, action) {
    var element = document.createElement("button");
    element.type = "button";
    element.textContent = text;
    if (title) { element.title = title; element.setAttribute("aria-label", title); }
    element.addEventListener("click", action);
    return element;
  }
  /** doc is a document, or a function that reads one from the page. */
  async function save(pressed, doc, format) {
    pressed.disabled = true;
    try { files.save(typeof doc === "function" ? await doc() : doc, format); } finally { pressed.disabled = false; }
  }
  function section(title, doc, text, source) {
    var part = document.createElement("section");
    var heading = document.createElement("h2");
    heading.textContent = title;
    var row = document.createElement("div");
    row.className = "row";
    [["pdf", "PDF"], ["docx", "Word"], ["xlsx", "Excel"]].forEach(function (pair) {
      row.appendChild(button(pair[1], chrome.i18n.getMessage("saveAs", [pair[1]]), function (event) { save(event.currentTarget, doc, pair[0]); }));
    });
    if (text) {
      var turn = button(chrome.i18n.getMessage("buttonLabel"), "", function () { chrome.tabs.create({ url: core.importUrl(text, source) }); });
      turn.className = "wide";
      row.appendChild(turn);
    }
    part.appendChild(heading);
    part.appendChild(row);
    main.appendChild(part);
  }

  /** The selected part of the page, as text and as blocks. */
  function readSelection() {
    var selection = window.getSelection();
    if (!selection || !selection.rangeCount || !String(selection).trim()) return null;
    var box = document.createElement("div");
    box.appendChild(selection.getRangeAt(0).cloneContents());
    return { text: String(selection), blocks: self.ZavqeraCore.answerToBlocks(box), title: document.title };
  }

  async function start() {
    var tab = (await chrome.tabs.query({ active: true, currentWindow: true }))[0];
    var host = "";
    try { host = new URL(tab.url).hostname; } catch (error) { host = ""; }
    var source = core.sourceOf(host);
    var target = { tabId: tab.id };
    if (source !== "web") {
      var chat = await chrome.tabs.sendMessage(tab.id, { zavqera: "answers" }).catch(function () { return null; });
      if (!chat) {
        // The page was open before the extension was installed or updated.
        await chrome.scripting.insertCSS({ target: target, files: ["content.css"] });
        await chrome.scripting.executeScript({ target: target, files: ["core.js", "files.js", "content.js"] });
        chat = await chrome.tabs.sendMessage(tab.id, { zavqera: "answers" });
      }
      if (chat && chat.answers) section(chrome.i18n.getMessage("wholeChat"), function () { return chrome.tabs.sendMessage(tab.id, { zavqera: "chat" }); }, "", source);
    }
    await chrome.scripting.executeScript({ target: target, files: ["core.js"] });
    var picked = (await chrome.scripting.executeScript({ target: target, func: readSelection }))[0].result;
    if (picked && picked.blocks.length) section(chrome.i18n.getMessage("selectedText"), { title: core.titleOf(picked.blocks) || picked.title, blocks: picked.blocks }, picked.text, source);
  }

  function nothing() {
    if (main.childElementCount) return;
    var note = document.createElement("p");
    note.textContent = chrome.i18n.getMessage("nothing");
    main.appendChild(note);
  }
  // Chrome's own pages and the Web Store cannot be read by any extension.
  start().then(nothing, nothing);
})();
