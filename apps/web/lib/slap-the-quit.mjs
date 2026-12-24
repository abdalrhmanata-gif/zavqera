// "Slap the Quit": eight New Year's resolutions stand on a shelf and a hand
// keeps reaching for them. Slap it away. Every second is a day or more, so a
// score is a date: "My resolutions lasted until March 4."
//
// This file holds every word and every rule, and no drawing: the same engine
// runs in the page and in the tests, where a slow, an average and a quick
// player show that the game is neither over at once nor endless.

export const SLAP_PATH = "/slap-the-quit";
/** In the order of the rows in public/slap-the-quit/things.webp. */
export const THINGS = [
  { id: "clock", name: "the alarm clock", goal: "Wake up early" },
  { id: "piggy", name: "the piggy bank", goal: "Save money" },
  { id: "plant", name: "the plant", goal: "Keep a plant alive" },
  { id: "book", name: "the book", goal: "Read more" },
  { id: "phone", name: "the phone", goal: "Less screen time" },
  { id: "dumbbell", name: "the dumbbell", goal: "Get stronger" },
  { id: "shoe", name: "the running shoe", goal: "Go running" },
  { id: "pan", name: "the frying pan", goal: "Cook at home" },
];

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
/** 0 is 1 January, 364 is 31 December. The year is nobody's in particular. */
export const LAST_DAY = 364;
/** 8 January: the second Friday of January 2027, known as Quitter's Day. */
export const QUITTERS_DAY = 7;

export function dateParts(day) {
  let left = Math.min(LAST_DAY, Math.max(0, Math.floor(day)));
  let month = 0;
  while (left >= LENGTHS[month]) { left -= LENGTHS[month]; month += 1; }
  return { month, day: left + 1, name: MONTHS[month] };
}

export function dateText(day) {
  const date = dateParts(day);
  return `${date.name} ${date.day}`;
}

/** Slow at first, so that Quitter's Day is a real step; 31 December after about two and a half minutes. */
export function dayAt(seconds) {
  const t = Math.max(0, seconds);
  return Math.min(LAST_DAY, 0.5 * t + 0.0129 * t * t);
}

const ramp = (t, from, to, seconds) => from + (to - from) * Math.min(1, Math.max(0, t / seconds));
/** Seconds between two hands. */
export const spawnEvery = (t) => (t < 28 ? ramp(t, 1.2, 0.46, 28) : ramp(t - 28, 0.46, 0.16, 70));
/** Seconds a hand needs from the edge to the thing. */
export const reachTime = (t) => (t < 28 ? ramp(t, 1.6, 0.9, 28) : ramp(t - 28, 0.9, 0.46, 70));
export const maxHands = (t) => (t < 4 ? 1 : t < 9 ? 2 : t < 18 ? 3 : t < 32 ? 4 : t < 50 ? 5 : 8);

export const GRAB_TIME = 0.2;
export const PULL_TIME = 0.42;

/**
 * @param {{ random?: () => number }} [options]
 * The engine knows places only as slot numbers and progress from 0 to 1; the
 * page turns that into pixels.
 */
export function createGame({ random = Math.random } = {}) {
  const game = {
    time: 0, day: 0, over: false, won: false, slaps: 0, streak: 0, best: 0, saves: 0, lastLost: -1,
    slots: THINGS.map(() => ({ state: "home", since: 0, glad: 0 })),
    hands: [], events: [], nextId: 1, wait: 0.7, friendWait: 16,
  };
  const say = (type, more = {}) => game.events.push({ type, ...more });
  const home = () => game.slots.map((slot, k) => (slot.state === "home" ? k : -1)).filter((k) => k >= 0);
  const lost = () => game.slots.map((slot, k) => (slot.state === "lost" ? k : -1)).filter((k) => k >= 0);
  const one = (list) => list[Math.floor(random() * list.length)];

  function send(kind) {
    const taken = new Set(game.hands.map((hand) => hand.slot));
    const free = (kind === "friend" ? lost() : home()).filter((k) => !taken.has(k));
    if (!free.length) return false;
    const t = game.time;
    const styles = kind === "friend" || t < 6 ? ["plain"] : t < 13 ? ["plain", "plain", "sneak"] : ["plain", "plain", "sneak", "fake"];
    game.hands.push({
      id: game.nextId++, kind, slot: one(free), phase: "in", time: 0, reach: 0, style: one(styles),
      length: (kind === "friend" ? 1.9 : reachTime(t)) * (0.9 + random() * 0.25), hits: kind === "glove" ? 2 : 1, side: random(), tilt: random(),
    });
    say("send", { kind });
    return true;
  }

  function lose(hand) {
    game.slots[hand.slot] = { state: "lost", since: game.time, glad: 0 };
    game.lastLost = hand.slot;
    game.best = Math.max(game.best, game.streak);
    game.streak = 0;
    say("lost", { slot: hand.slot, left: home().length });
    if (!game.slots.some((slot) => slot.state !== "lost")) { game.over = true; say("over"); }
  }

  /** How far along the way the hand is, 0 at the edge and 1 at the thing. */
  function reachOf(hand) {
    const p = Math.min(1, hand.time / hand.length);
    if (hand.style === "sneak") return p < 0.4 ? p * 1.45 : p < 0.72 ? 0.58 + Math.sin((p - 0.4) * 40) * 0.012 : 0.58 + ((p - 0.72) / 0.28) ** 2 * 0.42;
    if (hand.style === "fake") return p < 0.42 ? (p / 0.42) * 0.74 : p < 0.66 ? 0.74 - ((p - 0.42) / 0.24) * 0.4 : 0.34 + ((p - 0.66) / 0.34) ** 1.6 * 0.66;
    return p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
  }

  game.step = (dt) => {
    if (game.over) return;
    game.time += dt;
    const before = dateParts(game.day).month;
    const quitters = game.day < QUITTERS_DAY;
    game.day = dayAt(game.time);
    if (dateParts(game.day).month !== before) say("month", { month: dateParts(game.day).month });
    if (quitters && game.day >= QUITTERS_DAY) say("quitters-day");
    if (game.day >= LAST_DAY) { game.over = true; game.won = true; game.best = Math.max(game.best, game.streak); say("won"); return; }

    game.wait -= dt;
    game.friendWait -= dt;
    const thieves = game.hands.filter((hand) => hand.kind !== "friend" && hand.phase !== "hit").length;
    if (game.friendWait <= 0 && lost().length && !game.hands.some((hand) => hand.kind === "friend")) {
      if (send("friend")) game.friendWait = 15 + random() * 6;
    }
    if (game.wait <= 0 && thieves < maxHands(game.time)) {
      send(game.time > 18 && random() < Math.min(0.3, (game.time - 18) / 110) ? "glove" : "thief");
      game.wait = spawnEvery(game.time) * (0.75 + random() * 0.5);
    }

    for (const hand of game.hands) {
      hand.time += dt;
      if (hand.phase === "in") {
        hand.reach = reachOf(hand);
        if (hand.time >= hand.length) {
          hand.reach = 1;
          hand.time = 0;
          if (hand.kind === "friend") {
            hand.phase = "back";
            game.slots[hand.slot] = { state: "home", since: game.time, glad: game.time + 1.2 };
            say("returned", { slot: hand.slot });
          } else {
            hand.phase = "grab";
            game.slots[hand.slot].state = "held";
            say("grab", { slot: hand.slot });
          }
        }
      } else if (hand.phase === "grab") {
        if (hand.time >= GRAB_TIME) { hand.phase = "pull"; hand.time = 0; }
      } else if (hand.phase === "pull") {
        hand.reach = 1 - (hand.time / PULL_TIME) ** 2 * 1.1;
        if (hand.time >= PULL_TIME) { hand.phase = "done"; lose(hand); if (game.over) break; }
      } else if (hand.time >= 0.55) hand.phase = "done";
    }
    game.hands = game.hands.filter((hand) => hand.phase !== "done");
  };

  /** A tap that landed on a hand. Returns what it did. */
  game.slap = (id) => {
    const hand = game.hands.find((item) => item.id === id);
    if (!hand || game.over || hand.phase === "hit" || hand.phase === "back") return "nothing";
    if (hand.kind === "friend") {
      hand.phase = "hit";
      hand.time = 0;
      game.streak = 0;
      say("friend-slapped", { slot: hand.slot });
      return "friend";
    }
    hand.hits -= 1;
    if (hand.hits > 0) {
      // A glove is knocked back once before it gives up, unless it already holds something.
      if (hand.phase === "in") hand.time = Math.max(0, hand.time - hand.length * 0.3);
      say("dent", { slot: hand.slot, id });
      return "dent";
    }
    const clutch = hand.phase !== "in";
    if (clutch) { game.saves += 1; game.slots[hand.slot] = { state: "home", since: game.time, glad: game.time + 0.9 }; }
    else game.slots[hand.slot].glad = game.time + 0.5;
    hand.phase = "hit";
    hand.time = 0;
    game.slaps += 1;
    game.streak += 1;
    say("slap", { slot: hand.slot, clutch, streak: game.streak });
    return clutch ? "save" : "slap";
  };

  game.takeEvents = () => game.events.splice(0);
  game.left = () => game.slots.filter((slot) => slot.state !== "lost").length;
  return game;
}

/** ?f=63 in a shared link: the day a friend reached. */
export function friendDay(value) {
  if (!/^\d{1,3}$/.test(value ?? "")) return null;
  const day = Number(value);
  return day >= 0 && day <= LAST_DAY ? day : null;
}

/** One line under the result. Nothing here claims what other people do. */
export function resultLine(day, won) {
  if (won) return "All the way to New Year's Eve. The hand would like a word.";
  if (day < QUITTERS_DAY) return "Gone before Quitter's Day. The drawer was not even warm.";
  if (day < 31) return "You got past Quitter's Day. Then the hand got serious.";
  if (day < 90) return "The decorations are down and you were still slapping.";
  if (day < 181) return "Half the year, one very sore hand.";
  if (day < 304) return "The hand has started to respect you.";
  return "So close to New Year's Eve that you could smell it.";
}

export function shareMessage(day, won) {
  const reached = Math.floor(day);
  const line = won ? "I kept all my New Year's resolutions until December 31. 👑" : `My New Year's resolutions lasted until ${dateText(reached)}. 🖐️`;
  return `${line}\nHow long will yours?\nhttps://zavqera.com${SLAP_PATH}?f=${reached}&utm_source=slap-the-quit`;
}

export const SLAP_LABELS = {
  title: "Slap the Quit",
  metaTitle: "Slap the Quit: how long will your resolutions last?",
  metaDescription: "Eight New Year's resolutions, one sneaky hand. Slap it away and see which date you reach. Free, in your browser, no account.",
  lead: "8 New Year's resolutions. Don't let the hand take them.",
  slapIt: "SLAP IT!",
  friend: (day) => `A friend's resolutions lasted until ${dateText(day)}. Beat that.`,
  drawer: "QUITTERS' DRAWER",
  lastOne: "LAST ONE!",
  welcomeBack: "WELCOME BACK!",
  wasFriend: "THAT WAS A FRIEND!",
  quittersDay: "QUITTER'S DAY!",
  saved: "SAVED!",
  slaps: ["SLAP!", "NOPE!", "NOT TODAY!", "HANDS OFF!", "SLAP!", "GET OUT!"],
  lasted: "Your resolutions lasted until",
  wonTitle: "You kept them until",
  lastStanding: (name) => `Last to quit: ${name}.`,
  numbers: (slaps, best) => `${slaps} ${slaps === 1 ? "slap" : "slaps"}, best streak ${best}`,
  bestToday: (day) => `Your best this visit: ${dateText(day)}`,
  again: "Play again",
  share: "Challenge a friend",
  copied: "Copied. Paste it to a friend.",
  copyFailed: "Copy this:",
  soundOn: "Sound on",
  soundOff: "Sound off",
  real: "Got a real resolution?",
  realLink: "Play “Who quits first?” with strangers",
  howTitle: "How it works",
  how: [
    "A yellow hand is coming for one of your resolutions. Tap it, or click it, before it gets away.",
    "Even when it has grabbed something you have a moment: slap it and the thing comes back.",
    "The red glove needs two slaps.",
    "The green hand with a heart is a friend who brings something back. Leave it alone.",
    "On a keyboard, the numbers 1 to 8 slap the hand that is after that thing, counted from the top left.",
    "Your score is the date you reach. When the shelf is empty, the year is over.",
  ],
  privacy: "Nothing is saved on your device and there is no account. We only count that a game was opened, finished or shared.",
  canvasLabel: "The game: a shelf with eight things and a hand that tries to take them.",
};
