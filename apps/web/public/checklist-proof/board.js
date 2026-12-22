// The board's list: every open item that has an owner or a date, late first.
(function () {
  "use strict";
  var core = window.ChecklistProof;
  var w = window.ChecklistProofWords.get();
  var t = window.TrelloPowerUp.iframe({ appName: "Checklist Proof" });
  document.documentElement.lang = window.ChecklistProofWords.current();
  document.documentElement.dir = document.documentElement.lang === "ar" ? "rtl" : "ltr";
  document.getElementById("by").textContent = w.by;
  var rows = document.getElementById("rows");
  var tabs = document.getElementById("tabs");
  var day = core.today();
  var items = [];
  var names = {};
  var me = "";
  var shown = "all";
  rows.textContent = w.loading;

  function make(tag, name, text) {
    var element = document.createElement(tag);
    if (name) element.className = name;
    if (text !== undefined) element.textContent = text;
    return element;
  }
  function dateText(due) {
    var parts = due.split("-").map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]).toLocaleDateString(document.documentElement.lang, { day: "numeric", month: "short", year: "numeric" });
  }
  var FILTERS = {
    all: function (step) { return !step.done; },
    late: function (step) { return core.isLate(step, day); },
    mine: function (step) { return !step.done && step.owner === me; },
    needsProof: function (step) { return step.done && !step.proof; }
  };

  function draw() {
    tabs.textContent = "";
    Object.keys(FILTERS).forEach(function (key) {
      var button = make("button", "", w[key] + " (" + items.filter(FILTERS[key]).length + ")");
      button.type = "button";
      button.setAttribute("aria-pressed", String(shown === key));
      button.addEventListener("click", function () { shown = key; draw(); });
      tabs.appendChild(button);
    });
    rows.textContent = "";
    if (!items.length) { rows.appendChild(make("p", "", w.emptyBoard)); return; }
    var head = make("div", "row head");
    ["", w.owner, w.due, w.proof].forEach(function (text) { head.appendChild(make("span", "", text)); });
    rows.appendChild(head);
    items.filter(FILTERS[shown]).forEach(function (step) {
      var row = make("div", "row");
      var name = make("div");
      var text = make("div", "", (step.done ? "✓ " : "") + step.name);
      text.dir = "auto";
      name.appendChild(text);
      var card = make("a", "card", step.card.name);
      card.href = "#";
      card.title = w.open;
      card.addEventListener("click", function (event) { event.preventDefault(); t.showCard(step.card.id); });
      name.appendChild(card);
      row.appendChild(name);
      row.appendChild(make("div", "", names[step.owner] || w.nobody));
      row.appendChild(make("div", core.isLate(step, day) ? "lateword" : "", step.due ? dateText(step.due) : "—"));
      var proof = make("div");
      var url = core.linkIn(step.proof);
      if (url) {
        var link = make("a", "", step.proof);
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        proof.appendChild(link);
      } else proof.textContent = step.proof || "—";
      row.appendChild(proof);
      rows.appendChild(row);
    });
  }

  /** Reads the cards a few at a time, so that a large board stays quick. */
  function readCards(cards) {
    var waiting = cards.filter(function (card) { return (card.checklists || []).some(function (list) { return (list.checkItems || []).length; }); });
    function worker() {
      var card = waiting.shift();
      if (!card) return Promise.resolve();
      return t.get(card.id, "shared", core.KEY, {}).catch(function () { return {}; }).then(function (saved) {
        core.stepsOf(card.checklists, saved).forEach(function (step) {
          if (step.owner || step.due || step.proof) { step.card = card; items.push(step); }
        });
        return worker();
      });
    }
    return Promise.all([worker(), worker(), worker(), worker(), worker(), worker()]);
  }

  Promise.all([t.cards("id", "name", "checklists"), t.board("members"), t.member("id")]).then(function (all) {
    (all[1].members || []).forEach(function (member) { names[member.id] = member.fullName || member.username; });
    me = all[2].id;
    return readCards(all[0]);
  }).then(function () {
    // Late and nearest first; items without a date last.
    items.sort(function (a, b) { return (a.due || "9999") < (b.due || "9999") ? -1 : (a.due || "9999") > (b.due || "9999") ? 1 : 0; });
    draw();
  }).catch(function () { rows.textContent = w.failed; });
})();
