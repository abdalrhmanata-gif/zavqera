var t = TrelloPowerUp.iframe(), o = document.getElementById("o"), start = Date.now();
function look(why) { t.card("checklists").then(function (c) { o.textContent += why + " " + (Date.now() - start) + "ms " + JSON.stringify(c).slice(0, 700) + "\n"; }, function (e) { o.textContent += why + " ERR " + e + "\n"; }); }
[0, 500, 2000, 6000].forEach(function (ms) { setTimeout(function () { look("timer"); }, ms); });
t.render(function () { look("render"); });
