// The section on a card: its steps, each with an owner, a due date and proof.
(function () {
  "use strict";
  var core = window.ChecklistProof;
  var t = window.TrelloPowerUp.iframe();
  var w = window.ChecklistProofWords.get(t);
  document.documentElement.lang = window.ChecklistProofWords.current(t);
  document.documentElement.dir = document.documentElement.lang === "ar" ? "rtl" : "ltr";
  var box = document.getElementById("steps");
  var add = document.getElementById("add");
  var hint = document.getElementById("hint");
  var problem = document.getElementById("problem");
  var removed = document.getElementById("removed");
  var send = document.getElementById("send");
  var sendLink = document.getElementById("sendlink");
  var members = [];
  var cardName = "";
  var drawn = "";
  add.placeholder = "+ " + w.add;
  add.setAttribute("aria-label", w.add);
  hint.textContent = w.addHint;
  sendLink.textContent = w.send + " ↗";
  document.getElementById("sendnote").textContent = w.sendNote;

  function make(tag, name, text) {
    var element = document.createElement(tag);
    if (name) element.className = name;
    if (text !== undefined) element.textContent = text;
    return element;
  }
  function resize() { return t.sizeTo("#content").catch(function () { /* the card was closed */ }); }
  function read() { return t.get("card", "shared", core.KEY, []).then(core.stepsOf); }

  // One save at a time, each on top of what Trello has now: a colleague may
  // have written on another step in the meantime. Resolves to true if kept.
  var queue = Promise.resolve();
  function save(change) {
    problem.textContent = "";
    removed.textContent = "";
    var result = queue.then(read).then(function (steps) {
      var changed = change(steps) || steps;
      var next = core.toSave(changed);
      if (!core.fits(next)) { problem.textContent = w.full; return resize().then(function () { return false; }); }
      return t.set("card", "shared", core.KEY, next).then(function () { draw(core.stepsOf(next)); return true; });
    }).catch(function () { problem.textContent = w.failed; return resize().then(function () { return false; }); });
    queue = result;
    return result;
  }
  function set(id, field, value) {
    return save(function (steps) { steps.forEach(function (step) { if (step.id === id) step[field] = value; }); });
  }

  function remove(step) {
    var place = 0;
    save(function (steps) {
      place = Math.max(0, steps.findIndex(function (other) { return other.id === step.id; }));
      return steps.filter(function (other) { return other.id !== step.id; });
    }).then(function (kept) {
      if (!kept) return;
      var undo = make("button", "link", w.undo);
      undo.type = "button";
      undo.addEventListener("click", function () { save(function (steps) { steps.splice(place, 0, step); return steps; }); });
      removed.append(w.removed + " ", undo);
      resize();
    });
  }

  /** A name can be longer than a line, so its field grows with it. */
  function grow(field) { field.style.height = "auto"; field.style.height = field.scrollHeight + "px"; }

  function line(step, canWrite, day) {
    var row = make("div", "step" + (step.done ? " done" : "") + (core.isLate(step, day) ? " late" : ""));
    var top = make("div", "name");
    var tick = make("input", "tick");
    tick.type = "checkbox";
    tick.checked = step.done;
    tick.setAttribute("aria-label", w.done + ": " + step.name);
    tick.addEventListener("change", function () {
      var ask = tick.checked && !step.proof;
      set(step.id, "done", tick.checked).then(function (kept) {
        // Done and nothing to show for it: the next thing to write is the proof.
        var proof = ask && kept && box.querySelector('[data-at="' + step.id + '-proof"]');
        if (proof) proof.focus();
      });
    });
    var name = make("textarea", "text");
    name.rows = 1;
    name.dir = "auto";
    name.maxLength = core.NAME_LENGTH;
    name.value = step.name;
    name.setAttribute("aria-label", w.step);
    name.addEventListener("input", function () { grow(name); });
    name.addEventListener("keydown", function (event) { if (event.key === "Enter" && !event.isComposing) { event.preventDefault(); name.blur(); } });
    name.addEventListener("change", function () { if (name.value.trim()) set(step.id, "name", name.value); else name.value = step.name; });
    top.append(tick, name);
    if (core.isLate(step, day)) top.appendChild(make("span", "lateword", w.late));
    if (canWrite) {
      var gone = make("button", "remove", "×");
      gone.type = "button";
      gone.title = w.remove;
      gone.setAttribute("aria-label", w.remove + ": " + step.name);
      gone.addEventListener("click", function () { remove(step); });
      top.appendChild(gone);
    }
    row.appendChild(top);

    var fields = make("div", "fields");
    var owner = make("select");
    owner.setAttribute("aria-label", w.owner + ": " + step.name);
    owner.appendChild(new Option(w.nobody, ""));
    members.forEach(function (member) { owner.appendChild(new Option(member.fullName || member.username, member.id)); });
    // Someone who has left the board keeps their step until it is changed.
    if (step.owner && !members.some(function (member) { return member.id === step.owner; })) owner.appendChild(new Option("—", step.owner));
    owner.value = step.owner;
    owner.addEventListener("change", function () { set(step.id, "owner", owner.value); });

    var due = make("input");
    due.type = "date";
    due.value = step.due;
    due.setAttribute("aria-label", w.due + ": " + step.name);
    due.addEventListener("change", function () { set(step.id, "due", due.value); });

    var proof = make("input", "proof");
    proof.type = "text";
    proof.dir = "auto";
    proof.maxLength = core.PROOF_LENGTH;
    proof.placeholder = w.proof + ": " + w.proofHint.charAt(0).toLowerCase() + w.proofHint.slice(1);
    proof.value = step.proof;
    proof.setAttribute("aria-label", w.proof + ": " + step.name);
    proof.addEventListener("keydown", function (event) { if (event.key === "Enter" && !event.isComposing) proof.blur(); });
    proof.addEventListener("change", function () { set(step.id, "proof", proof.value); });

    fields.append(owner, due, proof);
    row.appendChild(fields);
    [[tick, "done"], [name, "name"], [owner, "owner"], [due, "due"], [proof, "proof"]].forEach(function (pair) {
      pair[0].dataset.at = step.id + "-" + pair[1];
      pair[0].disabled = !canWrite;
    });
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

  /** True while someone has words in a field that are not saved yet. */
  function writing() {
    var active = document.activeElement;
    return Boolean(active && box.contains(active) && (active.type === "text" || active.type === "textarea") && active.value !== active.defaultValue);
  }

  function draw(steps) {
    var canWrite = t.memberCanWriteToModel("card");
    var day = core.today();
    // Trello asks for a new drawing after every change. The page is drawn
    // again only when what it shows is different, and never under the hands
    // of someone who is typing.
    var state = JSON.stringify([steps, members.map(function (member) { return member.id; }), canWrite, day, cardName]);
    if (state === drawn || (drawn && writing())) return resize();
    drawn = state;
    var at = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.at : "";
    box.textContent = "";
    steps.forEach(function (step) { box.appendChild(line(step, canWrite, day)); });
    box.querySelectorAll("input[type=text], textarea").forEach(function (field) { field.defaultValue = field.value; });
    box.querySelectorAll("textarea").forEach(grow);
    var back = at && box.querySelector('[data-at="' + at + '"]');
    if (back) back.focus();
    add.hidden = !canWrite;
    hint.hidden = !canWrite || steps.length > 0;
    var away = core.listLink(cardName, steps, document.documentElement.lang);
    if (away) sendLink.href = away;
    send.hidden = !canWrite || !away;
    return resize();
  }

  function addAll(names) {
    if (!names.length) return;
    // Emptied at once, so that leaving the field cannot add the step twice.
    // What did not fit comes back, so nothing typed is lost.
    add.value = "";
    save(function (steps) { return steps.concat(names.map(core.newStep)); }).then(function (kept) {
      if (!kept && !add.value) add.value = names.join(", ");
    });
  }
  add.addEventListener("keydown", function (event) { if (event.key === "Enter" && !event.isComposing) { event.preventDefault(); addAll(core.namesIn(add.value)); } });
  add.addEventListener("blur", function () { addAll(core.namesIn(add.value)); });
  add.addEventListener("paste", function (event) {
    var names = core.namesIn(event.clipboardData && event.clipboardData.getData("text"));
    if (names.length < 2) return;
    event.preventDefault();
    addAll(names);
  });

  function show() {
    return Promise.all([read(), t.board("members"), t.card("name")]).then(function (all) {
      members = (all[1].members || []).slice().sort(function (a, b) { return String(a.fullName).localeCompare(String(b.fullName)); });
      cardName = (all[2] && all[2].name) || "";
      return draw(all[0]);
    }).catch(function () { problem.textContent = w.failed; return resize(); });
  }
  // A drawing that waited for someone to finish typing is done afterwards.
  box.addEventListener("focusout", function () { setTimeout(show, 300); });
  t.render(show);
})();
