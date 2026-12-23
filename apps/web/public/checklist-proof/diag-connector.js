var ICON = new URL("icon-gray.svg", location.href).href;
function say(x, y) { parent.postMessage({ diag: x, data: y }, "https://trello.com"); }
TrelloPowerUp.initialize({
  "card-back-section": function (t) { t.card("checklists", "badges").then(function (c) { say("at back-section", c); }, function (e) { say("err", String(e)); });
    return { title: "Diag", icon: ICON, content: { type: "iframe", url: t.signUrl("./section.html"), height: 300 } }; },
  "card-badges": function (t) { t.card("checklists", "badges").then(function (c) { say("at badges", c); }); return []; },
  "board-buttons": function (t) { t.cards("id", "badges", "checklists").then(function (c) { say("cards", c); }); return [{ icon: { dark: ICON, light: ICON }, text: "Diag", condition: "always", callback: function (t) { return t.modal({ url: "./section.html", title: "x" }); } }]; }
});
