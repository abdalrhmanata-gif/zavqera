// The right-click menu ("Turn selection into a checklist") and the print page
// behind "PDF". The menu reads the selection only when the person uses it,
// through the page access Chrome grants for that one action.
// Chrome runs this file as a service worker; Firefox loads core.js before it.
if (typeof importScripts === "function") importScripts("core.js");

var core = self.ZavqeraCore;
var MENU_ID = "zavqera-turn-selection";

chrome.runtime.onInstalled.addListener(function () {
  chrome.contextMenus.removeAll(function () {
    chrome.contextMenus.create({
      id: MENU_ID,
      title: chrome.i18n.getMessage("menuTitle"),
      contexts: ["selection"]
    });
  });
});

/** The selection with its line breaks (the menu's own copy drops them). */
function readSelection(tabId) {
  return chrome.scripting.executeScript({
    target: { tabId: tabId },
    func: function () { return String(window.getSelection() || ""); }
  }).then(function (results) {
    return results && results[0] && typeof results[0].result === "string" ? results[0].result : "";
  }).catch(function () { return ""; });
}

function open(text, tab) {
  var host = "";
  try { host = new URL(tab && tab.url ? tab.url : "").hostname; } catch (error) { host = ""; }
  chrome.tabs.create({ url: core.importUrl(text, core.sourceOf(host)), index: tab ? tab.index + 1 : undefined });
}

chrome.contextMenus.onClicked.addListener(function (info, tab) {
  if (info.menuItemId !== MENU_ID) return;
  if (!tab || tab.id === undefined) return open(info.selectionText || "", tab);
  readSelection(tab.id).then(function (text) { open(text || info.selectionText || "", tab); });
});

// A document waits here, in memory, for the second it takes the print page
// to open and ask for it. It is never written anywhere.
var waiting = {};
chrome.runtime.onMessage.addListener(function (message, sender, reply) {
  if (!message) return;
  if (message.zavqera === "print") {
    var id = crypto.randomUUID();
    waiting[id] = message.doc;
    var tab = sender.tab;
    chrome.tabs.create({ url: chrome.runtime.getURL("print.html") + "#" + id, index: tab ? tab.index + 1 : undefined });
    setTimeout(function () { delete waiting[id]; }, 25000);
  } else if (message.zavqera === "take") {
    reply(waiting[message.id] || null);
    delete waiting[message.id];
  }
});
