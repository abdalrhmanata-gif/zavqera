import { madeWith, madeWithHtml } from "./share-links.mjs";
// The email someone gets when a teammate gives them a step: the pure part.
//
// Sent by the owner route after the database has accepted the change, only
// when the step goes to someone other than the person making the change, and
// at most once a day per step and person (the idempotency key). It goes to an
// editor of the workspace, whose address the database returned; never to an
// address typed into a form.

const MAX_TITLE = 90;

function oneLine(value, max) {
  const text = String(value ?? "").replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** Whether this change should tell anyone: a real person, and not yourself. */
export function shouldEmailStepOwner({ assigneeId, actorId }) {
  return typeof assigneeId === "string" && assigneeId.length > 0 && assigneeId !== actorId;
}

/** One email per step and person per day, however often the choice is changed back and forth. */
export function stepOwnerIdempotencyKey(actionId, assigneeId) {
  return `step-owner-${actionId}-${assigneeId}`;
}

export function stepOwnerLink(origin, missionId) {
  return `${String(origin).replace(/\/+$/, "")}/app/open/${encodeURIComponent(missionId)}`;
}

/**
 * doneLink, when given, is the /done/<token> page: the step's owner can mark
 * it done there with a note, link or photo, without signing in. It becomes
 * the main button; "Open the step" stays for everything else.
 */
export function stepOwnerEmail({ assignerEmail, stepTitle, missionName, link, doneLink = null }) {
  const title = oneLine(stepTitle, MAX_TITLE) || "A step";
  const mission = oneLine(missionName, 140);
  const who = oneLine(assignerEmail, 120) || "A teammate";
  const subject = oneLine(`${who} gave you a step: ${title}`, 140);
  const text = [
    `${who} gave you a step in ZAVQERA.`,
    "",
    `Step: ${title}`,
    ...(mission ? [`Mission: ${mission}`] : []),
    "",
    ...(doneLink ? [`Mark it done (no sign-in needed): ${doneLink}`, ""] : []),
    `Open it: ${link}`,
    "",
    doneLink
      ? "When it is done, press Mark it done and add the proof if you have it: a note, a link or a photo."
      : "When it is done, mark it done there and keep the proof: a receipt, a reference number or a link.",
    "",
    "You get this email because you are a member of a ZAVQERA workspace.",
    "",
    `Made with ZAVQERA: turn any plan into a checklist with owners, due dates and proof. ${madeWith("step_owner")}`,
  ].join("\n");
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;max-width:520px;color:#1a1a1a;line-height:1.5">
  <p style="font-size:18px;font-weight:bold;letter-spacing:2px;margin:0 0 24px">ZAVQERA</p>
  <p>${escapeHtml(who)} gave you a step in ZAVQERA.</p>
  <p style="margin:18px 0 4px;font-size:17px;font-weight:bold">${escapeHtml(title)}</p>
  ${mission ? `<p style="margin:0;color:#555">${escapeHtml(mission)}</p>` : ""}
  ${doneLink
    ? `<p style="margin:28px 0 10px"><a href="${escapeHtml(doneLink)}" style="background:#0b8f86;color:#ffffff;padding:12px 22px;border-radius:6px;text-decoration:none;display:inline-block;font-weight:bold">&#10003; Mark it done</a></p>
  <p style="margin:0 0 24px;font-size:14px"><a href="${escapeHtml(link)}" style="color:#1a1a1a">Open the step in ZAVQERA</a></p>
  <p style="font-size:14px">When it is done, press Mark it done and add the proof if you have it: a note, a link or a photo. No sign-in needed.</p>`
    : `<p style="margin:28px 0"><a href="${escapeHtml(link)}" style="background:#1a1a1a;color:#ffffff;padding:12px 22px;border-radius:6px;text-decoration:none;display:inline-block">Open the step</a></p>
  <p style="font-size:14px">When it is done, mark it done there and keep the proof: a receipt, a reference number or a link.</p>`}
  <p style="font-size:13px;color:#666">You get this email because you are a member of a ZAVQERA workspace.</p>
  ${madeWithHtml("step_owner")}
</div>`;
  return { subject, text, html };
}

/**
 * The email for someone outside the team who was given a step (a cleaner, a
 * contractor). They have no account, so there is one link: Mark it done.
 * The footer says what ZAVQERA is, for someone who has never heard of it.
 */
export function guestStepEmail({ assignerEmail, guestName = null, stepTitle, missionName, doneLink }) {
  const who = assignerEmail || "Someone";
  const hello = guestName ? `Hi ${guestName},` : "Hi,";
  const subject = `${who} asked you to do: ${stepTitle}`.slice(0, 180);
  const text = [
    hello,
    "",
    `${who} asked you to do this step${missionName ? ` for "${missionName}"` : ""}:`,
    "",
    stepTitle,
    "",
    `When it is done, mark it done here (no account needed): ${doneLink}`,
    "",
    "You can add a note, a link or a photo as proof. It takes a few seconds.",
    "",
    "--",
    "Sent with ZAVQERA, checklists where every step has an owner and proof: https://zavqera.com/?utm_source=email&utm_medium=guest_step",
  ].join("\n");
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;color:#1a1a1a;max-width:520px;line-height:1.5">
  <p>${escapeHtml(hello)}</p>
  <p>${escapeHtml(who)} asked you to do this step${missionName ? ` for <strong>${escapeHtml(missionName)}</strong>` : ""}:</p>
  <p style="font-size:18px;font-weight:bold;margin:16px 0">${escapeHtml(stepTitle)}</p>
  <p style="margin:24px 0 10px"><a href="${escapeHtml(doneLink)}" style="background:#0b8f86;color:#ffffff;padding:12px 22px;border-radius:6px;text-decoration:none;display:inline-block;font-weight:bold">&#10003; Mark it done</a></p>
  <p style="font-size:14px">When it is done, press the button and add a note, a link or a photo as proof. No account needed.</p>
  <p style="font-size:12px;color:#777;margin-top:32px">Sent with <a href="https://zavqera.com/?utm_source=email&amp;utm_medium=guest_step" style="color:#777">ZAVQERA</a>: checklists where every step has an owner and proof.</p>
</div>`;
  return { subject, html, text };
}
