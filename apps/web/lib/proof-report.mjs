// The proof report a business sends its client: /proof/<token>. The pure
// part, shared by the page, the API and the tests. The database decides who
// may make, stop and read a report (migration of 1 Dec 2026, 17:00).

import { parseMissionObjective } from "./mission-content.mjs";
import { isPhotoPath } from "./step-photo.mjs";

const TOKEN = /^[A-Za-z0-9_-]{32}$/;
const STATUSES = new Set(["PENDING", "RUNNING", "BLOCKED", "COMPLETED"]);
const GUEST_EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function isProofToken(value) {
  return typeof value === "string" && TOKEN.test(value);
}

export function proofReportUrl(origin, token) {
  return `${String(origin).replace(/\/+$/, "")}/proof/${token}`;
}

/** The report from read_proof_report, in a shape the page can trust; null if none. */
export function parseProofReport(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;
  const text = (value, max = 2000) => (typeof value === "string" ? value.slice(0, max) : "");
  const objective = text(data.objective, 4000);
  const steps = (Array.isArray(data.steps) ? data.steps : [])
    .filter((step) => step && typeof step === "object" && STATUSES.has(step.status) && text(step.title))
    .map((step) => {
      const url = text(step.url);
      return {
        title: text(step.title, 300),
        done: step.status === "COMPLETED",
        completedAt: step.status === "COMPLETED" && !Number.isNaN(Date.parse(step.completed_at)) ? step.completed_at : null,
        note: text(step.note, 500) || null,
        url: /^https?:\/\//i.test(url) ? url : null,
        photo: isPhotoPath(step.photo) ? step.photo : null,
        dueOn: /^\d{4}-\d{2}-\d{2}$/.test(text(step.due_on)) ? step.due_on : null,
      };
    });
  return {
    business: text(data.business, 200),
    missionName: objective ? parseMissionObjective(objective).name : "",
    closed: data.mission_status === "COMPLETED",
    steps,
    done: steps.filter((step) => step.done).length,
    total: steps.length,
  };
}

/** The steps of a report as a plan anyone can try on /try. */
export function reportPlan(report) {
  return { title: report.missionName || "Checklist", steps: report.steps.map((step) => step.title) };
}

/** A guest address as the database will store it, or null. */
export function cleanGuestEmail(value) {
  const email = typeof value === "string" ? value.trim().toLowerCase() : "";
  return email.length <= 254 && GUEST_EMAIL.test(email) ? email : null;
}

/** A guest's name, short, or null. */
export function cleanGuestName(value) {
  const name = typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, 80) : "";
  return name || null;
}

/** The sentence for a database refusal about guests. */
export function guestRefusal(message = "") {
  if (message.includes("GUEST_LIMIT_REACHED")) return "You have sent 20 steps to people outside the team today. Try again tomorrow.";
  if (message.includes("GUEST_EMAIL_INVALID")) return "Enter a valid email address.";
  if (message.includes("GUEST_STEP_CLOSED")) return "This step is already finished, or its mission is closed.";
  if (message.includes("42501") || message.includes("FORBIDDEN")) return "You cannot change this step.";
  return "The step could not be sent. Try again.";
}
