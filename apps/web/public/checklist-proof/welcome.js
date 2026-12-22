(function () {
  "use strict";
  var w = window.ChecklistProofWords.get();
  var t = window.TrelloPowerUp.iframe({ appName: "Checklist Proof" });
  document.documentElement.lang = window.ChecklistProofWords.current();
  document.documentElement.dir = document.documentElement.lang === "ar" ? "rtl" : "ltr";
  ["welcome", "step1", "step2", "step3", "kept", "start", "by"].forEach(function (id) { document.getElementById(id).textContent = w[id]; });
  document.getElementById("start").addEventListener("click", function () { t.closeModal(); });
})();
