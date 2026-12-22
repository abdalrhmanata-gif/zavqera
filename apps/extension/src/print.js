// The page behind "PDF": the answer laid out for paper, with Chrome's own
// print window on top, where "Save as PDF" is. Real text in every language,
// not a picture.
(function () {
  "use strict";
  var core = self.ZavqeraCore;
  var files = self.ZavqeraFiles;
  var page = document.getElementById("page");

  function make(tag, name, text) {
    var element = document.createElement(tag);
    if (name) element.className = name;
    if (text !== undefined) element.textContent = text;
    return element;
  }
  function fill(element, runs) {
    runs.forEach(function (run) {
      if (run.br) { element.appendChild(make("br")); return; }
      var node = document.createTextNode(run.t);
      [[run.c, "code"], [run.i, "em"], [run.b, "strong"]].forEach(function (pair) {
        if (!pair[0]) return;
        var outer = make(pair[1]);
        outer.appendChild(node);
        node = outer;
      });
      if (run.a) { var link = make("a"); link.href = run.a; link.appendChild(node); node = link; }
      element.appendChild(node);
    });
    element.dir = files.isRtl(core.plain(runs)) ? "rtl" : "ltr";
    return element;
  }
  function draw(block, index) {
    if (block.type === "who") return make("div", "who" + (index === 0 ? " first" : ""), block.text);
    if (block.type === "h") return fill(make("h" + Math.min(block.level, 4)), block.runs);
    if (block.type === "code") return make("pre", "", block.text);
    if (block.type === "hr") return make("hr");
    if (block.type === "table") {
      var table = make("table");
      var head = table.appendChild(make("thead"));
      var body = table.appendChild(make("tbody"));
      block.rows.forEach(function (row, at) {
        var line = (at ? body : head).appendChild(make("tr"));
        row.forEach(function (cell) { line.appendChild(fill(make(at ? "td" : "th"), cell)); });
      });
      table.dir = files.isRtl(block.rows.map(function (row) { return row.map(core.plain).join(" "); }).join(" ")) ? "rtl" : "ltr";
      return table;
    }
    if (block.type === "li") {
      var item = make("div", "item");
      item.dir = files.isRtl(core.plain(block.runs)) ? "rtl" : "ltr";
      item.style.marginInlineStart = block.depth * 16 + "pt";
      item.appendChild(make("span", "mark", block.mark));
      item.appendChild(fill(make("span"), block.runs));
      return item;
    }
    var paragraph = fill(make("p"), block.runs);
    if (block.depth) paragraph.style.marginInlineStart = block.depth * 16 + 6 + "pt";
    return paragraph;
  }

  var credit = make("p", "credit");
  var link = credit.appendChild(make("a", "", files.CREDIT));
  link.href = files.HOME + "pdf";
  var box = document.getElementById("credit");
  try { box.checked = localStorage.getItem("credit") !== "no"; } catch (error) { /* stays on */ }
  function show() { credit.hidden = !box.checked; }
  box.addEventListener("change", function () {
    show();
    try { localStorage.setItem("credit", box.checked ? "yes" : "no"); } catch (error) { /* for this time only */ }
  });
  document.getElementById("print").addEventListener("click", function () { window.print(); });
  document.getElementById("print").textContent = chrome.i18n.getMessage("saveAs", ["PDF"]) || "Save as PDF";

  function render(doc) {
    // The file's suggested name is the page's title.
    document.title = files.fileName(doc.title, "").replace(/\.$/, "");
    var blocks = doc.blocks;
    var title = make("h1", "title", doc.title);
    title.dir = files.isRtl(doc.title) ? "rtl" : "ltr";
    page.appendChild(title);
    if (blocks[0] && blocks[0].type === "h" && core.titleOf(blocks) === doc.title) blocks = blocks.slice(1);
    blocks.forEach(function (block, index) { page.appendChild(draw(block, index)); });
    page.appendChild(credit);
    show();
    setTimeout(function () { window.print(); }, 250);
  }

  // Kept for this tab only, so that reloading the page does not empty it.
  var kept = sessionStorage.getItem("doc");
  if (kept) { render(JSON.parse(kept)); return; }
  chrome.runtime.sendMessage({ zavqera: "take", id: location.hash.slice(1) }, function (doc) {
    if (!doc) { page.textContent = chrome.i18n.getMessage("nothing"); return; }
    try { sessionStorage.setItem("doc", JSON.stringify(doc)); } catch (error) { /* too long to keep */ }
    render(doc);
  });
})();
