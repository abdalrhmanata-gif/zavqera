// The live checklist: one link, everybody ticks. The pure part.
//
// The list itself is a plan link (private.plan_links), made here, on /try or
// by an assistant's create_checklist_link; what is ticked is in
// private.plan_ticks. The words below are the English source; the other five
// languages are in i18n-tables.

import { ASK_WORDS } from "./ask.mjs";

export const LIST_PATH = "/live-checklist";
export const LIST_NAME_MAX = 40;
export const LIST_NOTE_MAX = 140;
export const LIST_TITLE_MAX = 90;
/** Where a list was made on our own pages; an assistant's own name stands there for the others. */
export const LIST_VIAS = ["web", "list", "copy", "try", "library"];

/**
 * Where a list came from, as it is kept with the list. Our own tries have a
 * title that starts with "ZAVQERA test" and are kept apart, so that the other
 * numbers are lists made by other people.
 */
export const TEST_SOURCE = "test";
export const listSource = (title, source) => (/^zavqera test\b/i.test(String(title).trim()) ? TEST_SOURCE : source);

const CODE = /^[a-z2-9]{12}$/;
export const isListCode = (value) => typeof value === "string" && CODE.test(value);
export const listLink = (code, origin = "https://zavqera.com") => `${String(origin).replace(/\/+$/, "")}/p/${code}`;

export const LIST_WORDS = {
  metaTitle: "Shared checklist, no account, live for everyone",
  metaDescription: "Write or paste your steps and send one link. Anyone who opens it can tick a step, and everyone sees what is done and by whom. Free, no account.",
  title: "One list. Everyone ticks.",
  lead: "Write the steps and send one link. Whoever opens it ticks a step with one tap, and everyone sees it.",
  small: ASK_WORDS.small,
  name: "What is the list for?",
  nameExample: "For example: Handing over the flat",
  steps: "The steps, one on each line",
  stepsExample: "Write them, or paste a list from anywhere",
  fromChat: "Did ChatGPT, Claude or Gemini write your list? Copy it and paste it here. It becomes a list everyone can tick.",
  make: "Make the list",
  working: ASK_WORDS.working,
  mine: "Your lists",
  hint: "Tap a step when it is done. Everyone with this link sees it.",
  progress: "{done} of {count} done",
  allDone: "All done",
  detail: "Add your name or a note",
  addNote: "Add a note",
  who: "Your name (optional)",
  note: ASK_WORDS.noteDone,
  save: "Save",
  back: ASK_WORDS.back,
  untick: "Is this step not done after all?",
  untickYes: "Yes, it is not done",
  keep: ASK_WORDS.keep,
  ready: "Your list is ready. Send the link.",
  message: "{title}. Tick a step when it is done, no account needed:",
  send: ASK_WORDS.sendLink,
  copy: ASK_WORDS.copy,
  copied: ASK_WORDS.copied,
  copyFailed: ASK_WORDS.copyFailed,
  loopTitle: "Need a list of your own?",
  loopText: "It gets its own link. No account, about ten seconds.",
  loopNew: "Make your own list",
  loopCopy: "Use these steps again, nothing ticked",
  saveTitle: "Want an owner and a date on each step?",
  saveText: "Save a copy in a free account and add owners, due dates and photos as proof. This page stays as it is.",
  saveButton: "Save a copy, free",
  tryButton: "Get a link everyone can tick",
  tryText: "No account: they tick the steps, and you see it live.",
  careful: "Anyone can make a list here, and ZAVQERA does not check them. Never write passwords or card numbers in it.",
  report: "Report this list",
  whoSees: "Everyone with this link can see the list, tick it and take a tick back. It is deleted 30 days after the last tick, and after a year at the latest.",
  goneTitle: "This list is gone",
  goneText: "Nobody ticked anything for 30 days, or the link is incomplete.",
  errorSteps: "Write what the list is for and at least two steps, one on each line.",
  errorLong: "A list holds up to 25 steps. Take some out, or make two lists.",
  errorLink: "A name can't hold a web address.",
  errorBusy: "Too many lists are being made right now. Try again in a little while.",
  errorUnavailable: ASK_WORDS.errorUnavailable,
};

export const LIST_ERRORS = {
  INVALID: LIST_WORDS.errorSteps,
  TOO_LONG: LIST_WORDS.errorLong,
  LINK: LIST_WORDS.errorLink,
  BUSY: LIST_WORDS.errorBusy,
  UNAVAILABLE: LIST_WORDS.errorUnavailable,
  NOT_FOUND: LIST_WORDS.goneText,
};

/** What the database returned, in a shape a page can trust. */
export function parseLiveList(data) {
  if (!data || typeof data !== "object" || typeof data.title !== "string" || !Array.isArray(data.steps)) return null;
  const steps = data.steps.filter((step) => typeof step === "string" && step);
  if (!data.title || steps.length < 2 || steps.length !== data.steps.length) return null;
  const text = (value) => (typeof value === "string" && value ? value : null);
  const ticks = (Array.isArray(data.ticks) ? data.ticks : [])
    .filter((tick) => Number.isInteger(tick?.step) && tick.step >= 1 && tick.step <= steps.length)
    .map((tick) => ({ step: tick.step, who: text(tick.who), note: text(tick.note), at: text(tick.at) }));
  return { title: data.title, steps, ticks, source: text(data.source) ?? "web" };
}
