// What Trello asks the Power-Up for: the section on a card, the badges on its
// front, the board's list, and a short welcome.
(function () {
  "use strict";
  var core = window.ChecklistProof;
  var w = window.ChecklistProofWords.get();
  var ICON = new URL("icon-gray.svg", location.href).href;
  var LIGHT = new URL("icon-white.svg", location.href).href;

  function stepsOn(t) { return t.get("card", "shared", core.KEY, []).then(core.stepsOf); }
  function shortDate(day) {
    var parts = day.split("-").map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]).toLocaleDateString(window.ChecklistProofWords.current(), { day: "numeric", month: "short" });
  }

  window.TrelloPowerUp.initialize({
    "card-back-section": function (t) {
      return stepsOn(t).then(function (steps) {
        // Someone who can only read has nothing to do on an empty card.
        if (!steps.length && !t.memberCanWriteToModel("card")) return null;
        return { title: w.title, icon: ICON, content: { type: "iframe", url: t.signUrl("./section.html"), height: steps.length ? 160 : 70 } };
      });
    },
    "card-badges": function (t) {
      return stepsOn(t).then(function (steps) {
        if (!steps.length) return [];
        var count = core.countOf(steps, core.today());
        var badges = [{ text: count.done + "/" + count.total, icon: count.done === count.total ? LIGHT : ICON, color: count.done === count.total ? "green" : null }];
        if (count.late) badges.push({ text: w.lateCount.replace("{n}", count.late), color: "red" });
        else if (count.next) badges.push({ text: shortDate(count.next.due) });
        return badges;
      });
    },
    "board-buttons": function () {
      return [{ icon: { dark: LIGHT, light: ICON }, text: w.board, condition: "always", callback: function (t) {
        return t.modal({ url: "./board.html", title: w.board, fullscreen: false, height: 620, accentColor: "#0B7A73" });
      } }];
    },
    "on-enable": function (t) {
      return t.modal({ url: "./welcome.html", title: w.title, height: 430, accentColor: "#0B7A73" });
    }
  });
})();
