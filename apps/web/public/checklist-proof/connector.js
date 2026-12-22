// What Trello asks the Power-Up for: the section on a card, one badge on its
// front, the board's list, and a short welcome.
(function () {
  "use strict";
  var core = window.ChecklistProof;
  var w = window.ChecklistProofWords.get();
  var ICON = new URL("icon-gray.svg", location.href).href;
  var LIGHT = new URL("icon-white.svg", location.href).href;

  function stepsOn(t) {
    return Promise.all([t.card("checklists"), t.get("card", "shared", core.KEY, {})]).then(function (both) {
      return core.stepsOf(both[0].checklists, both[1]);
    });
  }
  function shortDate(day) {
    var parts = day.split("-").map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]).toLocaleDateString(window.ChecklistProofWords.current(), { day: "numeric", month: "short" });
  }

  window.TrelloPowerUp.initialize({
    "card-back-section": function (t) {
      return stepsOn(t).then(function (steps) {
        // A card without a checklist stays as it is.
        if (!steps.length) return null;
        return { title: w.title, icon: ICON, content: { type: "iframe", url: t.signUrl("./section.html"), height: 120 } };
      });
    },
    "card-badges": function (t) {
      return stepsOn(t).then(function (steps) {
        var count = core.countOf(steps, core.today());
        if (count.late) return [{ text: w.lateCount.replace("{n}", count.late), icon: LIGHT, color: "red" }];
        if (count.next) return [{ text: shortDate(count.next.due), icon: ICON }];
        return [];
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
  }, { appName: "Checklist Proof" });
})();
