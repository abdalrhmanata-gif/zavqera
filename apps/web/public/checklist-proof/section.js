// The section on a card: one line for each checklist item, with its owner,
// due date and proof. Ticking stays in Trello's own checklist.
(function () {
  "use strict";
  var core = window.ChecklistProof;
  var w = window.ChecklistProofWords.get();
  var t = window.TrelloPowerUp.iframe({ appName: "Checklist Proof" });
  document.documentElement.lang = window.ChecklistProofWords.current();
  document.documentElement.dir = document.documentElement.lang === "ar" ? "rtl" : "ltr";
  var box = document.getElementById("steps");
  var problem = document.getElementById("problem");
  var drawn = "";

  function make(tag, name, text) {
    var element = document.createElement(tag);
    if (name) element.className = name;
    if (text !== undefined) element.textContent = text;
    return element;
  }
  function resize() { return t.sizeTo("#content").catch(function () { /* the card was closed */ }); }

  // One save at a time, each on top of what Trello has now: a colleague may
  // have written on another line in the meantime.
  var queue = Promise.resolve();
  function save(id, change) {
    problem.textContent = "";
    queue = queue.then(function () {
      return Promise.all([t.card("checklists"), t.get("card", "shared", core.KEY, {})]);
    }).then(function (both) {
      var steps = core.stepsOf(both[0].checklists, both[1]);
      steps.forEach(function (step) { if (step.id === id) Object.assign(step, change); });
      var next = core.toSave(steps);
      if (!core.fits(next)) { problem.textContent = w.full; return null; }
      return t.set("card", "shared", core.KEY, next);
    }).catch(function () { problem.textContent = w.failed; }).then(resize);
    return queue;
  }

  function line(step, members, canWrite, day) {
    var row = make("div", "step" + (step.done ? " done" : "") + (core.isLate(step, day) ? " late" : ""));
    var name = make("div", "name");
    name.appendChild(make("span", "tick", step.done ? "✓" : "○"));
    var text = make("span", "text", step.name);
    text.dir = "auto";
    name.appendChild(text);
    if (core.isLate(step, day)) name.appendChild(make("span", "lateword", w.late));
    row.appendChild(name);

    var fields = make("div", "fields");
    var owner = make("select");
    owner.setAttribute("aria-label", w.owner + ": " + step.name);
    owner.appendChild(new Option(w.nobody, ""));
    members.forEach(function (member) { owner.appendChild(new Option(member.fullName || member.username, member.id)); });
    // Someone who has left the board keeps their line until it is changed.
    if (step.owner && !members.some(function (member) { return member.id === step.owner; })) owner.appendChild(new Option("—", step.owner));
    owner.value = step.owner;
    owner.addEventListener("change", function () { save(step.id, { owner: owner.value }); });

    var due = make("input");
    due.type = "date";
    due.value = step.due;
    due.setAttribute("aria-label", w.due + ": " + step.name);
    due.addEventListener("change", function () { save(step.id, { due: due.value }); });

    var proof = make("input", "proof");
    proof.type = "text";
    proof.dir = "auto";
    proof.maxLength = core.PROOF_LENGTH;
    proof.placeholder = w.proof + ": " + w.proofHint.toLowerCase();
    proof.value = step.proof;
    proof.setAttribute("aria-label", w.proof + ": " + step.name);
    proof.addEventListener("change", function () { save(step.id, { proof: proof.value }); });

    [owner, due, proof].forEach(function (field) { field.disabled = !canWrite; fields.appendChild(field); });
    row.appendChild(fields);
    var url = core.linkIn(step.proof);
    if (url) {
      var more = make("div", "more");
      var link = make("a", "", url.replace(/^https?:\/\//, "").slice(0, 70));
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      more.appendChild(link);
      row.appendChild(more);
    }
    return row;
  }

  t.render(function () {
    return Promise.all([t.card("checklists"), t.get("card", "shared", core.KEY, {}), t.board("members")]).then(function (all) {
      var steps = core.stepsOf(all[0].checklists, all[1]);
      var members = (all[2].members || []).slice().sort(function (a, b) { return String(a.fullName).localeCompare(String(b.fullName)); });
      var canWrite = t.memberCanWriteToModel("card");
      var day = core.today();
      // Trello asks for a new drawing after every change. Someone who is
      // typing keeps their field: the page is drawn again only when what it
      // shows is different, and not under their hands.
      var state = JSON.stringify([steps, members.map(function (member) { return member.id; }), canWrite, day]);
      if (state === drawn) return null;
      var active = document.activeElement;
      if (drawn && active && active.type === "text" && active.value !== active.defaultValue) return null;
      drawn = state;
      box.textContent = "";
      var list = null;
      var several = steps.some(function (step) { return step.list !== steps[0].list; });
      steps.forEach(function (step) {
        if (several && step.list !== list) box.appendChild(make("h2", "", step.list));
        list = step.list;
        box.appendChild(line(step, members, canWrite, day));
      });
      document.getElementById("note").textContent = !steps.length ? w.empty : canWrite ? w.tick : w.readOnly;
      box.querySelectorAll("input[type=text]").forEach(function (field) { field.defaultValue = field.value; });
      return resize();
    });
  });
})();
