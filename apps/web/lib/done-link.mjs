// "Mark it done" from the email: the pure part.
//
// The email for a new step owner carries /done/<token>. The token is 32
// random bytes in base64url (43 characters); the database keeps only its
// hash and decides everything else (see the migration of 1 Dec 2026).

import { parseMissionObjective } from "./mission-content.mjs";

const TOKEN = /^[A-Za-z0-9_-]{43}$/;
const STATES = new Set(["open", "done", "cancelled", "expired", "gone", "invalid"]);

export function isDoneToken(value) {
  return typeof value === "string" && TOKEN.test(value);
}

export function doneLinkUrl(origin, token) {
  return `${String(origin).replace(/\/+$/, "")}/done/${token}`;
}

/** The preview from step_done_link_preview, in a shape the page can trust. */
export function parseDonePreview(data) {
  const row = data && typeof data === "object" && !Array.isArray(data) ? data : {};
  const state = STATES.has(row.state) ? row.state : "invalid";
  if (state === "invalid") return { state };
  const text = (value) => (typeof value === "string" ? value : "");
  const objective = text(row.objective);
  return {
    state,
    title: text(row.title),
    missionName: objective ? parseMissionObjective(objective).name : "",
    dueOn: /^\d{4}-\d{2}-\d{2}$/.test(text(row.due_on)) ? row.due_on : null,
    proofNote: text(row.proof_note) || null,
    proofUrl: text(row.proof_url) || null,
    hasPhoto: row.has_photo === true,
  };
}

/** Why a link cannot be used, as a sentence for the person holding it. */
export function doneLinkProblem(state) {
  switch (state) {
    case "expired": return "This link has expired. Open the step in ZAVQERA to mark it done.";
    case "gone": return "This step is no longer yours, or its mission is closed. Open ZAVQERA to see it.";
    case "cancelled": return "This step was cancelled, so there is nothing to mark done.";
    case "invalid": return "This link does not work. It may have been copied only in part.";
    default: return "";
  }
}
