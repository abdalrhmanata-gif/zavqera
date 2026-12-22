// Checklist Proof, a Trello Power-Up by ZAVQERA. The rules, without any page.
//
// Everything a team writes here is kept by Trello itself, on the card (shared
// Power-Up data). Nothing is sent to zavqera.com: these are plain files, with
// no server, account or token behind them.
//
// Trello allows 4,096 characters for each card, so an entry is short:
//   { "<checklist item id>": [member id, "YYYY-MM-DD", proof] }
(function (root) {
  "use strict";
  var KEY = "steps";
  var PROOF_LENGTH = 240;
  var ROOM = 4000;

  function clean(entry) {
    var list = Array.isArray(entry) ? entry : [];
    var due = typeof list[1] === "string" && /^\d{4}-\d{2}-\d{2}$/.test(list[1]) ? list[1] : "";
    return { owner: typeof list[0] === "string" ? list[0] : "", due: due, proof: typeof list[2] === "string" ? list[2].slice(0, PROOF_LENGTH) : "" };
  }

  /** Today as YYYY-MM-DD where the reader is, not in London. */
  function today(now) {
    var date = now || new Date();
    return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
  }

  /**
   * A card's checklist items in Trello's order, with what the team added.
   * Where the board has Trello's own dates and members on items, they are
   * the starting point.
   */
  function stepsOf(checklists, saved) {
    var steps = [];
    (checklists || []).forEach(function (checklist) {
      (checklist.checkItems || []).slice().sort(function (a, b) { return (a.pos || 0) - (b.pos || 0); }).forEach(function (item) {
        var kept = saved && saved[item.id];
        var entry = clean(kept);
        steps.push({
          id: item.id, list: checklist.name || "", name: item.name || "", done: item.state === "complete",
          owner: kept ? entry.owner : item.idMember || "", due: kept ? entry.due : item.due ? today(new Date(item.due)) : "", proof: entry.proof
        });
      });
    });
    return steps;
  }

  /** What to keep: only items that still exist and have something written. */
  function toSave(steps) {
    var out = {};
    steps.forEach(function (step) {
      if (step.owner || step.due || step.proof) out[step.id] = [step.owner || "", step.due || "", (step.proof || "").trim().slice(0, PROOF_LENGTH)];
    });
    return out;
  }
  function fits(saved) { return JSON.stringify(saved).length <= ROOM; }

  function isLate(step, day) { return !step.done && Boolean(step.due) && step.due < day; }

  /** The numbers behind the badge and the board's list. */
  function countOf(steps, day) {
    var next = steps.filter(function (step) { return !step.done && step.due; }).sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : 0; })[0];
    return {
      total: steps.length,
      done: steps.filter(function (step) { return step.done; }).length,
      late: steps.filter(function (step) { return isLate(step, day); }).length,
      unproven: steps.filter(function (step) { return step.done && !step.proof && (step.owner || step.due); }).length,
      next: next || null
    };
  }

  /** A web address in a proof becomes a link; anything else stays text. */
  function linkIn(proof) {
    var found = /https?:\/\/[^\s<>"']+/i.exec(proof || "");
    if (!found) return "";
    try { var url = new URL(found[0]); return /^https?:$/.test(url.protocol) ? url.href : ""; } catch (error) { return ""; }
  }

  root.ChecklistProof = { KEY: KEY, PROOF_LENGTH: PROOF_LENGTH, clean: clean, today: today, stepsOf: stepsOf, toSave: toSave, fits: fits, isLate: isLate, countOf: countOf, linkIn: linkIn };
})(typeof self !== "undefined" ? self : globalThis);
