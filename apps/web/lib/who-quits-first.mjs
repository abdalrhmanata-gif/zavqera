// "Who quits first?": pick one thing to do every day, tap when it is done,
// miss three days and you are out. Played in a room of ten strangers or with
// friends in a group chat. English only for now. Every rule and every word of
// the game is here; the tables are in the migration of 22 Dec 2026.

export const QUITS_PATH = "/who-quits-first";
export const FREE_PASSES = 2;
export const ROOM_SIZE = 10;
export const NAME_MAX = 24;
export const GOAL_MAX = 80;
/** World totals are shown only once they mean something. */
export const TOTALS_FROM = 50;

// The order is stored as a number: add at the end, never reorder or remove.
// Nothing here about weight, food or alcohol: a daily pass/fail game is the
// wrong tool for those.
export const QUIT_KINDS = Object.freeze([
  ["🏃", "Move for 20 minutes"],
  ["📖", "Read 10 pages"],
  ["🗣️", "Practise a language"],
  ["✍️", "Write something"],
  ["🎸", "Practise an instrument"],
  ["🚶", "Go for a walk"],
  ["📵", "No phone in bed"],
  ["🧹", "Tidy for 10 minutes"],
  ["🧑‍💻", "Work on my side project"],
  ["📚", "Study for 30 minutes"],
  ["☎️", "Talk to someone I care about"],
  ["🧘", "Sit still for 10 minutes"],
].map(([emoji, label]) => Object.freeze({ emoji, label })));

export const ADJECTIVES = Object.freeze(["Brave", "Sleepy", "Stubborn", "Cheerful", "Mighty", "Quiet", "Cosmic", "Polite", "Restless", "Golden", "Clever", "Fearless", "Dramatic", "Patient", "Wobbly", "Turbo", "Humble", "Lucky", "Grumpy", "Electric", "Curious", "Unstoppable", "Gentle", "Suspicious"]);
export const ANIMALS = Object.freeze([
  ["🦦", "Otter"], ["🦊", "Fox"], ["🐢", "Turtle"], ["🦉", "Owl"], ["🐧", "Penguin"], ["🦔", "Hedgehog"], ["🐙", "Octopus"], ["🦙", "Llama"],
  ["🐝", "Bee"], ["🦥", "Sloth"], ["🐘", "Elephant"], ["🦩", "Flamingo"], ["🐺", "Wolf"], ["🦡", "Badger"], ["🐬", "Dolphin"], ["🦎", "Lizard"],
  ["🐼", "Panda"], ["🦅", "Eagle"], ["🐌", "Snail"], ["🦘", "Kangaroo"], ["🐿️", "Squirrel"], ["🦈", "Shark"], ["🐐", "Goat"], ["🦆", "Duck"],
].map(([emoji, name]) => Object.freeze({ emoji, name })));

export const isRoomCode = (value) => typeof value === "string" && /^[a-z2-9]{10}$/.test(value);
export const isSecret = (value) => typeof value === "string" && /^[0-9a-f]{64}$/.test(value);
export const isDay = (value) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));

/** The calendar day where the player is. */
export function localDay(now = new Date()) {
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
}
/** The day that is ending in the last time zone on Earth: nobody is called out too early. */
export function slowestDay(now = new Date()) {
  return new Date(now.getTime() - 12 * 3600 * 1000).toISOString().slice(0, 10);
}
const dayNumber = (day) => Math.round(Date.parse(`${day}T00:00:00Z`) / 86400000);

/** Where a player stands on `day`: days missed before it, passes left, in or out. */
export function standing(player, day) {
  const doneToday = player.last !== null && player.last >= day;
  const missed = Math.max(0, dayNumber(day) - dayNumber(player.start) - (player.taps - (doneToday ? 1 : 0)));
  return { doneToday, missed, passes: Math.max(0, FREE_PASSES - missed), out: missed > FREE_PASSES };
}

export function playerName(player) {
  if (player.name) return player.name;
  return `${ADJECTIVES[player.adjective] ?? "Brave"} ${ANIMALS[player.animal]?.name ?? "Otter"}`;
}
export const playerEmoji = (player) => (player.name ? player.name.trim().charAt(0).toUpperCase() : ANIMALS[player.animal]?.emoji ?? "🦦");
export const playerGoal = (player) => player.goal ?? QUIT_KINDS[player.kind]?.label ?? "";

/**
 * The room as one player sees it: still in first, then whoever did it most.
 * They are judged by their own calendar day; everyone else by the last day
 * that is over everywhere, so nobody is shown as out while it is still
 * evening where they live.
 */
export function board(players, { meId = null, today, slowest }) {
  return players.map((player) => {
    const isMe = player.id === meId;
    return { ...player, ...standing(player, isMe ? today : slowest), doneToday: player.last !== null && player.last >= today, isMe };
  }).sort((a, b) => Number(a.out) - Number(b.out) || b.taps - a.taps || a.id - b.id);
}

/** What a player's device keeps: their number in the room and their key. */
export const makeKey = (id, secret) => `${id}.${secret}`;
export function parseKey(value) {
  const match = /^([1-9]\d?)\.([0-9a-f]{64})$/.exec(typeof value === "string" ? value : "");
  return match ? { id: Number(match[1]), secret: match[2] } : null;
}

const days = (n) => `${n} ${n === 1 ? "day" : "days"}`;
export const daysText = days;

const link = (path) => `https://zavqera.com${path}${path.includes("?") ? "&" : "?"}utm_source=quits`;

/** What a player sends: into the friends' chat, or to dare anyone. */
export function shareText({ me, still, total, code, world }) {
  const state = me.out ? `Out after ${days(me.taps)}.` : `${days(me.taps)} done, still in.`;
  const room = total > 1 ? ` ${still} of ${total} left in my room.` : "";
  return `Who quits first?\n${playerGoal(me)}: ${state}${room}\n${world ? "Think you would last longer?" : "Join us:"} ${link(world ? QUITS_PATH : `${QUITS_PATH}/${code}`)}`;
}
export function inviteText({ goal, code }) {
  return `Who quits first? I'm in: "${goal}", every day. Pick your own thing. Miss three days and you're out.\n${link(`${QUITS_PATH}/${code}`)}`;
}

/** The player's own way back in from another device or a calendar. The key is after the #, so it never reaches a server log. */
export const privateLink = (code, key, origin = "https://zavqera.com") => `${origin}${QUITS_PATH}/${code}#${key}`;

const ics = (text) => String(text).replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, "\\n");
/** Calendar lines hold at most 75 bytes; longer ones continue after a space. */
function fold(line) {
  const out = [];
  let current = "";
  let size = 0;
  for (const char of line) {
    const bytes = new TextEncoder().encode(char).length;
    if (size + bytes > 73) { out.push(current); current = " "; size = 1; }
    current += char;
    size += bytes;
  }
  return [...out, current].join("\r\n");
}
/** A reminder at 20:00 for 30 days, because a web page cannot knock. */
export function reminderCalendar({ goal, code, key }, { now = new Date(), origin } = {}) {
  const day = localDay(now).replaceAll("-", "");
  const url = privateLink(code, key, origin);
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ZAVQERA//Who quits first//EN", "BEGIN:VEVENT",
    `UID:quits-${code}-${parseKey(key)?.id ?? 0}@zavqera.com`, `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d{3}/g, "")}`,
    `DTSTART:${day}T200000`, "DURATION:PT10M", "RRULE:FREQ=DAILY;COUNT=30",
    `SUMMARY:${ics(`Did you do it? ${goal}`)}`, `DESCRIPTION:${ics(`Tap that you did it: ${url}`)}`, `URL:${url}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:PT0M", `DESCRIPTION:${ics("Did you do it today?")}`, "END:VALARM",
    "END:VEVENT", "END:VCALENDAR", ""].map(fold).join("\r\n");
}

export const QUITS_LABELS = Object.freeze({
  metaTitle: "Who quits first? A New Year's resolution game",
  metaDescription: "Pick one thing to do every day and tap when it's done. Miss three days and you're out. Play against strangers or your group chat. No app, no account.",
  title: "Who quits first?",
  lead: "Pick one thing to do every day. Tap when it's done. Miss three days and you're out.",
  small: "Free. No app, no account, no email.",
  pick: "What will you do every day?",
  joinWorld: "Put me in a room",
  joinWorldNote: "You get a made-up name and a room of up to ten people who are trying too. Nobody can write anything, so nobody can be rude.",
  pickFirst: "Pick one thing first.",
  friendsTitle: "Or play it in your group chat",
  friendsNote: "You get a link to send. Everyone picks their own thing, and only people with the link see the room.",
  name: "First name or nickname",
  goal: "Your thing, every day",
  goalExample: "e.g. Read 10 pages",
  openRoom: "Open a room",
  joinRoom: "I'm in",
  working: "One moment…",
  yourRooms: "Your rooms",
  roomLink: (code) => `Room ${code.slice(0, 4).toUpperCase()}`,
  rulesTitle: "The rules",
  rules: [
    "Your first day is the day you join.",
    "Tap once a day, before midnight where you are.",
    "You have two free passes. The third day you miss puts you out.",
    "Being out is not the end. Start again in a new room whenever you like.",
    "Nobody checks. You only have yourself to fool.",
  ],
  totals: (joined, stillIn) => `${joined.toLocaleString("en-US")} people joined. ${stillIn.toLocaleString("en-US")} are still in.`,
  questionsTitle: "Good to know",
  questions: [
    ["When is Quitter's Day 2027?", "Friday 8 January. It is the second Friday of January, named by the fitness app Strava as the day many people give up their New Year's resolutions. Two free passes are meant to carry you past it."],
    ["Do I need an accountability partner?", "No. Join a room and you are placed with people you don't know. They see your daily tick, never your real name."],
    ["Do I have to start on 1 January?", "No. The game starts the day you join, and rooms open all year."],
    ["What if I forget to tap?", "It counts as a missed day, even if you did it. Put the reminder in your calendar when you join."],
  ],
  planTitle: "Want a plan for the whole year instead?",
  planText: "Resolution Receipts turns one resolution into twelve monthly check-ins.",
  planLink: "Make a 2027 plan",
  worldRoom: "A room of strangers",
  friendsRoom: "Your group's room",
  left: (still, total) => `${still} of ${total} still in`,
  you: "you",
  tap: "I did it today",
  tapped: "Done for today. See you tomorrow.",
  tappedFirst: "First day done. See you tomorrow.",
  passesLeft: ["No free passes left. Miss one more day and you're out.", "One free pass left.", "Two free passes left."],
  outTitle: "You're out",
  outText: (n) => (n === 0 ? "Three days got away. It happens to most people in January. Start again today." : `You did it ${n === 1 ? "once" : `${n} times`}, and that still counts. Start again today.`),
  again: "Start again",
  lastOne: "You're the last one standing.",
  alone: "You're the first one here. Others are added as they arrive.",
  aloneFriends: "Nobody else is here yet. Send the link to your group.",
  rowDone: "Done today",
  rowOut: "Out",
  rowWaiting: "Not yet today",
  passMarks: (missed) => `${missed} of 2 free passes used`,
  share: "Dare someone",
  invite: "Send the link",
  copied: "Copied. Paste it anywhere.",
  copyFailed: "Copy this:",
  reminder: "Remind me at 8 pm",
  reminderNote: "This page can't notify you, so put it in your calendar: every day at 8 pm for 30 days, with your private link inside.",
  keepTitle: "Don't lose your place",
  keep: "Copy my private link",
  keepNote: "It opens this room as you, on any device. Keep it to yourself.",
  leave: "Leave and delete me",
  stay: "No, stay in",
  leaveSure: "Yes, delete me",
  leaveNote: "Your line disappears from the room at once. This cannot be undone.",
  watching: "You're watching this room.",
  watchJoin: "Join a room yourself",
  joinTitle: "Someone thinks you'll quit first",
  joinText: "Pick one thing to do every day. Miss three days and you're out.",
  errors: {
    BUSY: "Too many people are joining right now. Try again in an hour.",
    FULL: "This room is full. Open your own instead.",
    NOT_FOUND: "This room is gone, or you have left it.",
    OUT: "Three days were missed, so this room is closed for you.",
    INVALID: "Something is missing. Check both fields. If they are filled in, check your device's date.",
    UNAVAILABLE: "That did not go through. Check your connection and try again.",
  },
  privacyTitle: "What we keep",
  privacy: "In a room of strangers: which thing you picked, how many days you tapped, and a made-up name. In your group's room: the name and the thing you typed. No email and no account. Rooms nobody uses are deleted after 60 days, and you can delete yourself at any time.",
});
