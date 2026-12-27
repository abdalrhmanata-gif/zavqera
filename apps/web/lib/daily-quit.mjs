// "The Daily Quit": a request for ChatGPT, which draws the front page of the
// newspaper from the day somebody gives up a New Year's resolution. The paper
// carries its own address, zavqera.com/quit, in plain sight: in the request
// the visitor reads and in the picture they get. Whoever sees a shared paper
// can print their own.
//
// Every word of the page is in this file. English only; the request asks for
// the paper in the language the person writes in, and gets it.

import { LAST_DAY, dateParts, dateText } from "./slap-the-quit.mjs";

export const QUIT_PATH = "/quit";
export const PAPER_ADDRESS = "zavqera.com/quit";

/**
 * What ChatGPT is asked. Tried on 27 December 2026 with invented people: the
 * weekday it printed was wrong twice, so it is told to leave it out; and the
 * reason for the date ended up inside the picture until it was sent to the
 * reply.
 */
export const QUIT_PROMPT = `Based on everything you know about me, draw the front page of THE DAILY QUIT, a funny newspaper printed on the day in 2027 when I give up my New Year's resolution.

You choose the resolution I would break first and the exact date. Some people last three days, some last until autumn. Be honest, not random.

One big headline that starts with the date (no weekday), one picture of the scene without my face, two tiny side stories from my life. Kind, but a little too honest. Leave out health, weight, money, family and names. Write it in the language I usually use with you.

At the bottom, print the paper's address: ${PAPER_ADDRESS}

In your reply, not in the picture, tell me in one sentence why that date.`;

/** A new chat with the request typed in. The visitor presses send. */
export const QUIT_CHAT_URL = `https://chatgpt.com/?q=${encodeURIComponent(QUIT_PROMPT)}`;

const pad = (value) => String(value).padStart(2, "0");

/** 0 to 364 → "01-12", the way a shared date is written in its address. */
export function dayCode(day) {
  const date = dateParts(day);
  return `${pad(date.month + 1)}-${pad(date.day)}`;
}

/** "01-12" → 11; anything that is not a date of 2027 → null. */
export function dayFromCode(code) {
  const found = /^(\d\d)-(\d\d)$/.exec(code ?? "");
  const day = found ? dayOf(Number(found[1]) - 1, Number(found[2])) : -1;
  return day < 0 ? null : day;
}

export const quitDatePath = (day) => `${QUIT_PATH}/${dayCode(day)}`;

export function quitShareText(day) {
  return `ChatGPT thinks I'll give up my New Year's resolution on ${dateText(day)}. 🗞️ Which day did it give you?\nhttps://zavqera.com${quitDatePath(day)}`;
}

/** A shared list, filled in and not made until its button is pressed (lib/shared-list.mjs reads what stands after the #). */
export const QUIT_LIST_URL = `/shared-list#title=${encodeURIComponent("Proving the paper wrong")}&items=${encodeURIComponent("Week 1 done|Week 2 done|Week 3 done|Week 4 done")}`;

/** The dates the headline turns through while somebody reads it. */
export const HEADLINE_DAYS = [2, 13, 330, 7, 61, 1, 227, 18];

/**
 * Front pages ChatGPT really drew on 27 December 2026: first the founder's
 * own, from his own chats and put into English, then three for people we made up.
 */
export const QUIT_EXAMPLES = [
  { file: "founder.webp", width: 900, height: 985, alt: "Front page: 18 January 2027, he gives up on spending less time on ZAVQERA! After 18 days the project won again. At the bottom: zavqera.com/quit" },
  { file: "inbox.webp", width: 876, height: 920, alt: "Front page: 31 January 2027, I give up on my “answer messages the same day” resolution. A dog sleeps next to a laptop. At the bottom: zavqera.com/quit" },
  { file: "alarm.webp", width: 632, height: 894, alt: "Front page: 14 January 2027, resolution officially on hold. After a heroic 13 days, the dream of waking up at 5 has met its match. At the bottom: zavqera.com/quit" },
  { file: "movil.webp", width: 633, height: 954, alt: "Front page in Spanish: 27 November 2027, the resolution to look at the phone less comes to its end, again. At the bottom: zavqera.com/quit", lang: "es" },
];

export const QUIT_LABELS = {
  name: "The Daily Quit",
  metaTitle: "The Daily Quit: which day will you give up? Ask ChatGPT",
  metaDescription: "Ask ChatGPT for the newspaper front page from the day you quit your New Year's resolution. The request is already typed. Free, no account here.",
  earLeft: "Printed once",
  earRight: "For one reader",
  edition: "2027",
  headline: (date) => `${date}: you give up.`,
  friendHeadline: (date) => `${date}: a friend of yours gives up.`,
  friendLine: "a friend of yours gives up.",
  cardHeadline: ["January ??:", "you give up."],
  cardFriend: "I give up.",
  title: "Which day will you quit your New Year's resolution? ChatGPT has a guess.",
  lead: "It has been reading your questions for months. Ask it for the front page from the day you give up.",
  friendTitle: "That is what ChatGPT says. Which day does it give you?",
  print: "Print my front page",
  printNote: "Opens ChatGPT with the request typed in. You press send. A free account is enough.",
  opened: "The request is copied too. If the box is empty, or you are asked to sign in, open your ChatGPT app and paste it.",
  founder: "The founder's own front page. He has nothing to say in his defence.",
  examplesTitle: "Fresh off the press",
  examplesNote: "Drawn by ChatGPT for three people we made up. Yours comes out in your own language.",
  dateTitle: "Which day did you get?",
  dateLead: "Send it to your friends. The earliest date buys the coffee.",
  month: "Month",
  day: "Day",
  share: "Send my date",
  shared: "Copied. Paste it to your friends.",
  shareFailed: "Copy this:",
  requestTitle: "The request, word for word",
  copy: "Copy the request",
  copied: "Copied",
  copyFailed: "Select the text above and copy it.",
  tips: [
    "Use a normal chat. A temporary chat can't draw pictures.",
    "New to ChatGPT? Write three true things about yourself above the request.",
    "Another assistant should do it too, if it can draw and remembers your chats.",
  ],
  wrongTitle: "Prove the paper wrong",
  wrongText: "Pick one thing to do every day and join a room of people trying too. Miss three days and you are out.",
  wrongLink: "Play “Who quits first?”",
  listText: "Or keep it between friends: a shared list they can open and tick with you, no account.",
  listLink: "Make my four-week list",
  privacy: "We never see your chat or your picture. We only count that a button was pressed.",
  notOpenAi: "ChatGPT belongs to OpenAI, which has nothing to do with this page. The Daily Quit is printed by ZAVQERA, the home of shared lists and checklists that need no account.",
  homeText: "Which day will you quit?",
  homeLink: "Let ChatGPT print the front page.",
  cardLine: "Which day does ChatGPT give you?",
};

const DAYS = Array.from({ length: LAST_DAY + 1 }, (_, day) => dateParts(day));

export const MONTH_NAMES = [...new Set(DAYS.map((date) => date.name))];
/** How many days a month of 2027 has; months count from 0. */
export const monthLength = (month) => DAYS.filter((date) => date.month === month).length;
/** Month 0 and day 12 → 11, the twelfth day of the year. */
export const dayOf = (month, day) => DAYS.findIndex((date) => date.month === month && date.day === day);
