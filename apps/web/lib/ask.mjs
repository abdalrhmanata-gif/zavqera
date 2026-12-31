// "Ask someone": one request, one link, one answer. The pure part.
//
// The database (migration of 24 Dec 2026) decides everything that matters:
// lengths, no web addresses in a request, what may follow what. The words
// below are the English source; the other five languages are in i18n-tables.

export const ASK_PATH = "/ask";
export const ASKER_MAX = 40;
export const WHAT_MAX = 200;
export const PROOF_MAX = 80;
export const NOTE_MAX = 280;
export const ASK_STATES = ["waiting", "doing", "done", "cannot"];
/** Where a request was made: this page, by somebody who had just answered one, in Google Workspace, or ("link") by an assistant for somebody. */
export const ASK_VIAS = ["web", "turn", "studio", "gmail", "link"];

const CODE = /^[a-z2-9]{12}$/;
const SECRET = /^[0-9a-f]{64}$/;

export const isAskCode = (value) => typeof value === "string" && CODE.test(value);
export const isAskSecret = (value) => typeof value === "string" && SECRET.test(value);

export function isAskDay(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** One line of text, or "" when there is nothing in it. */
export const askText = (value, max) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "");

/**
 * How an assistant's request is answered. The link says it ("?k="), because it
 * only chooses the words on the buttons: the answer stored is the same.
 */
export const ASK_KINDS = ["task", "yes_no", "text"];
const KIND_MARKS = { task: "t", yes_no: "yn", text: "a" };
/** The kind a link names, or null for a request made on the page or in Gmail. */
export const askKind = (mark) => ASK_KINDS.find((kind) => KIND_MARKS[kind] === mark) ?? null;

/** The link to send. The private key is never part of it. */
export const askLink = (code, origin = "https://zavqera.com", kind = null) => `${String(origin).replace(/\/+$/, "")}${ASK_PATH}/${code}${kind ? `?k=${KIND_MARKS[kind]}` : ""}`;

/** The code and the kind in a link somebody gave, or null. */
export function askCodeInText(value) {
  const found = typeof value === "string" ? /(?:^|\/ask\/)([a-z2-9]{12})(?:\?k=([a-z]+))?(?:[#&\s]|$)/.exec(value.trim()) : null;
  return found ? { code: found[1], kind: askKind(found[2]) } : null;
}

/**
 * The answer, ready to go back the way the question came. "#watch" opens the
 * page on the answer, in any browser, for whoever asked.
 */
export const askAnswerText = ({ state, what, note, code, kind = null }) => `${state}: ${what}${note ? `\n${note}` : ""}\n\n${askLink(code, undefined, kind)}#watch`;

export const ASK_WORDS = {
  lead: "Write what you need and send one link. They answer with one tap: on it, done, or can't.",
  small: "Free. No account for you or for them.",
  asker: "Your name",
  what: "What do you need from them?",
  whatExample: "For example: Send me the signed lease",
  due: "By when? (optional)",
  proof: "What will show it is done? (optional)",
  proofExample: "For example: the receipt number",
  make: "Make my link",
  working: "One moment…",
  asksYou: "{name} asks you",
  by: "By",
  wants: "To show it is done:",
  onIt: "On it",
  // A word after "|" only tells two uses of one English word apart.
  done: "Done|answer",
  cannot: "Can't",
  noteDone: "What shows it is done? (optional)",
  noteCannot: "Why not? (optional)",
  send: "Send answer",
  back: "Back",
  sent: "{name} can see your answer.",
  tellText: "No message goes to {name} by itself. Send your answer back the way the question came.",
  tell: "Tell {name}",
  copyAnswer: "Copy the answer",
  stateWaiting: "No answer yet",
  stateDoing: "On it|state",
  stateDone: "Done|answer",
  stateCannot: "Can't do it",
  yes: "Yes",
  notSure: "Not sure yet",
  no: "No",
  noteMore: "Anything to add? (optional)",
  yourAnswer: "Your answer",
  noAnswer: "I can't answer this",
  stateAnswered: "Answered",
  turnTitle: "Who owes you an answer?",
  turnText: "Ask them the same way. It takes ten seconds and no account.",
  turnButton: "Ask someone",
  turnChatgpt: "Ask from ChatGPT",
  ready: "Your link is ready. Send it.",
  message: "{name} needs one thing from you. You can answer with one tap, no account needed:",
  sendLink: "Send the link",
  copy: "Copy the link",
  copied: "Copied",
  copyFailed: "Copy the link by hand:",
  watch: "This page shows the answer as soon as it comes.",
  whereAnswer: "The answer doesn't come by email. To find this page again, open zavqera.com/ask in this browser and look under \"Your requests\".",
  another: "Ask for something else",
  remove: "Delete this request",
  removeSure: "Yes, delete it for both of you",
  keep: "Keep it",
  yours: "Your requests",
  gmailTitle: "The same, inside Gmail™",
  gmailText: "A free add-on puts your request and the three buttons into the email you are writing, and shows the answer beside your inbox. It can't read your mail.",
  gmailAdd: "Add it to Gmail, free",
  gmailPrivacy: "What the add-on does with your data",
  careful: "Don't know this person? Don't answer. Never write passwords or card numbers here.",
  report: "Report this request",
  whoSees: "Everyone with this link can see the request and the answer. Both are deleted 60 days after the last change.",
  goneTitle: "This request is gone",
  goneText: "It was deleted, or nobody touched it for 60 days.",
  errorInvalid: "Write your name and what you need.",
  errorLink: "A request can't hold a web address. That protects people from fraud.",
  errorBusy: "Too many requests are being made right now. Try again in a little while.",
  errorUnavailable: "That did not work. Check your connection and try again.",
  errorAlready: "This was already answered as done.",
};

/** The Gmail add-on in apps/ask-addon, in Google's store since 30 December 2026. The name is the same there and on Google's permission page. */
export const ASK_ADDON = { name: "One-tap Answers: Request and Follow Up", store: "https://workspace.google.com/marketplace/app/onetap_answers_request_and_follow_up/312213358161", privacy: "/privacy#one-tap-answers" };

/** The words in the picture a sent link shows. It is one picture, so it is English for everybody. */
export const ASK_CARD = { title: "One question. One tap.", small: "No account needed.", answers: ["Done", "On it", "Can't"], site: "zavqera.com/ask" };

export const ASK_ERRORS = {
  INVALID: ASK_WORDS.errorInvalid,
  LINK: ASK_WORDS.errorLink,
  BUSY: ASK_WORDS.errorBusy,
  UNAVAILABLE: ASK_WORDS.errorUnavailable,
  ALREADY: ASK_WORDS.errorAlready,
  NOT_FOUND: ASK_WORDS.goneText,
};

export const STATE_WORDS = { waiting: ASK_WORDS.stateWaiting, doing: ASK_WORDS.stateDoing, done: ASK_WORDS.stateDone, cannot: ASK_WORDS.stateCannot };
const KIND_STATES = {
  yes_no: { doing: ASK_WORDS.notSure, done: ASK_WORDS.yes, cannot: ASK_WORDS.no },
  text: { done: ASK_WORDS.stateAnswered, cannot: ASK_WORDS.noAnswer },
};
/** An answer in the words its buttons had. */
export const askStateWord = (state, kind = null) => (KIND_STATES[kind]?.[state] ?? STATE_WORDS[state]).split("|")[0];
/** The same as a key for the page's own translations. */
export const askStateKey = (state, kind = null) => KIND_STATES[kind]?.[state] ?? STATE_WORDS[state];

/** What the database returned, in a shape a page can trust. */
export function parseAsk(data) {
  if (!data || typeof data !== "object" || Array.isArray(data) || !ASK_STATES.includes(data.state)) return null;
  const text = (value) => (typeof value === "string" && value ? value : null);
  if (!text(data.asker) || !text(data.what)) return null;
  return { asker: data.asker, what: data.what, proof: text(data.proof), due: isAskDay(data.due) ? data.due : null, state: data.state, note: text(data.note), answeredAt: text(data.answeredAt) };
}
