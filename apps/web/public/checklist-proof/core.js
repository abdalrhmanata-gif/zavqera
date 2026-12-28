// Checklist Proof, a Trello Power-Up by ZAVQERA. The rules, without any page.
//
// The steps are the Power-Up's own and not the items of Trello's checklist:
// on a real board Trello gives a Power-Up a checklist's name and an empty list
// of items (seen on 23 Dec 2026), unless every user hands over a token. We do
// not ask for one.
//
// Everything a team writes here is kept by Trello itself, on the card (shared
// Power-Up data). Nothing is sent to zavqera.com by itself: these are plain
// files, with no server, account or token behind them. The one way out is a link
// somebody presses, which opens our shared list with a copy of the open steps
// after the #, a part of an address that browsers do not send to a server.
//
// Trello allows 4,096 characters for each card, so a step is short:
//   [id, name, member id, "YYYY-MM-DD", 0 or 1, proof]
(function (root) {
  "use strict";
  var KEY = "steps";
  var NAME_LENGTH = 200;
  var PROOF_LENGTH = 240;
  var ROOM = 4000;

  function words(value, length) { return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, length) : ""; }

  /** The steps on a card, from what Trello kept. Anything else is left out. */
  function stepsOf(saved) {
    return (Array.isArray(saved) ? saved : []).filter(function (entry) {
      return Array.isArray(entry) && typeof entry[0] === "string" && entry[0] && words(entry[1], NAME_LENGTH);
    }).map(function (entry) {
      return {
        id: entry[0], name: words(entry[1], NAME_LENGTH), owner: typeof entry[2] === "string" ? entry[2] : "",
        due: typeof entry[3] === "string" && /^\d{4}-\d{2}-\d{2}$/.test(entry[3]) ? entry[3] : "",
        done: entry[4] === 1, proof: words(entry[5], PROOF_LENGTH)
      };
    });
  }
  function toSave(steps) {
    return steps.map(function (step) { return [step.id, words(step.name, NAME_LENGTH), step.owner, step.due, step.done ? 1 : 0, words(step.proof, PROOF_LENGTH)]; });
  }
  function fits(saved) { return JSON.stringify(saved).length <= ROOM; }

  /** One name for each line. Bullets, numbers and tick boxes are dropped. */
  function namesIn(text) {
    return String(text || "").split(/\r?\n/).map(function (line) {
      return words(line.replace(/^\s*(?:[-*•‣◦]\s+|\d{1,3}[.)]\s+)?(?:\[[ xX]?\]\s*|[☐☑☒✓✔]\s*)?/, ""), NAME_LENGTH);
    }).filter(Boolean);
  }
  function newStep(name) {
    return { id: Math.random().toString(36).slice(2, 8) || "step", name: name, owner: "", due: "", done: false, proof: "" };
  }

  /** Today as YYYY-MM-DD where the reader is, not in London. */
  function today(now) {
    var date = now || new Date();
    return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
  }
  function isLate(step, day) { return !step.done && Boolean(step.due) && step.due < day; }

  /** The numbers behind the badges. */
  function countOf(steps, day) {
    var next = steps.filter(function (step) { return !step.done && step.due; }).sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : 0; })[0];
    return {
      total: steps.length,
      done: steps.filter(function (step) { return step.done; }).length,
      late: steps.filter(function (step) { return isLate(step, day); }).length,
      next: next || null
    };
  }

  /** A web address in a proof becomes a link; anything else stays text. */
  function linkIn(proof) {
    var found = /https?:\/\/[^\s<>"']+/i.exec(proof || "");
    if (!found) return "";
    try { var url = new URL(found[0]); return /^https?:$/.test(url.protocol) ? url.href : ""; } catch (error) { return ""; }
  }

  /**
   * For someone who has no Trello: our shared list, filled in with the names
   * of the open steps. No owner, date or proof goes along.
   */
  var LIST_LANGUAGES = ["es", "pt", "fr", "de", "nb", "it", "nl", "pl", "sv", "tr", "ja"];
  function listLink(title, steps, language) {
    var names = steps.filter(function (step) { return !step.done; }).map(function (step) { return encodeURIComponent(step.name.replace(/\|/g, "/")); });
    if (!names.length) return "";
    var path = (LIST_LANGUAGES.indexOf(language) < 0 ? "" : "/" + language) + "/shared-list";
    return "https://zavqera.com" + path + "?utm_source=checklist-proof#title=" + encodeURIComponent(words(title, 80)) + "&items=" + names.join("|");
  }

  root.ChecklistProof = { KEY: KEY, NAME_LENGTH: NAME_LENGTH, PROOF_LENGTH: PROOF_LENGTH, stepsOf: stepsOf, toSave: toSave, fits: fits, namesIn: namesIn, newStep: newStep, today: today, isLate: isLate, countOf: countOf, linkIn: linkIn, listLink: listLink };
})(typeof self !== "undefined" ? self : globalThis);
