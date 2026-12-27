// The shared list: one link, and whoever has it adds, ticks and changes items.
// The pure part. The words are in lib/shared-list-words, one file per language.
//
// The browser names each item itself and sends changes, never whole lists, so
// a change made without a connection can wait on the device and be sent later,
// or twice, and mean the same thing. applyChanges below shows a change at once
// and does what private.shared_list_apply does in the database.

import { SHARED_PATH } from "./link-tools.mjs";

export { SHARED_LANGUAGES, SHARED_PATH, sharedHomePath } from "./link-tools.mjs";
export const SHARED_LIMITS = Object.freeze({ title: 90, text: 255, name: 40, names: 120, items: 300, lists: 40, changes: 300 });
export const REPEATS = ["day", "weekday", "week", "month", "year"];
/** Where a list was made: our own pages, and another person's list. */
export const SHARED_VIAS = ["web", "todo", "planner", "list", "again", "link", "ready", "rota"];

export const SITE_URL = "https://zavqera.com";
/** A deploy preview, where a list has to be tried before it is published. */
export const isTrialHost = (host) => /^deploy-preview-\d+--[a-z0-9-]+\.netlify\.app$/.test(String(host ?? ""));

const CODE = /^[a-z2-9]{12}$/;
export const isSharedCode = (value) => typeof value === "string" && CODE.test(value);
export const sharedLink = (code, origin = SITE_URL) => `${String(origin).replace(/\/+$/, "")}/l/${code}`;
/** A copy of a list that nobody can change. Its code opens no list. */
export const copyLink = (code) => `${SITE_URL}/c/${code}`;

/** One link for several lists. The codes stand after the #, which a browser never sends to a server. */
export const setLink = (codes, origin = SITE_URL) => `${String(origin).replace(/\/+$/, "")}${SHARED_PATH}#add=${codes.join(".")}`;
export const codesInHash = (hash) => [...new Set((/[#&]add=([a-z2-9.]+)/.exec(String(hash ?? ""))?.[1] ?? "").split(".").filter(isSharedCode))].slice(0, SHARED_LIMITS.lists);
/**
 * A list written into a link: /shared-list#title=Tacos&items=beef|lime|tortillas.
 * Any assistant can write one, and nothing is made until the reader presses the
 * button. The # keeps the items out of every server's logs; ?items= works too.
 */
export function listInLink(hash, search = "") {
  for (const part of [hash, search]) {
    const values = new URLSearchParams(String(part ?? "").replace(/^[#?]/, ""));
    const items = (values.get("items") ?? "").split(/[|\n]/).map((item) => cleanText(item, SHARED_LIMITS.text)).filter(Boolean).slice(0, SHARED_LIMITS.items);
    if (items.length) return { title: cleanText(values.get("title"), SHARED_LIMITS.title), items };
  }
  return null;
}
/** The same link, written by us. */
export const filledLink = (path, title, items) => `${SITE_URL}${path}#title=${encodeURIComponent(title)}&items=${items.map(encodeURIComponent).join("|")}`;
/** The code in a link somebody typed or pasted, or null. */
export const codeInText = (text) => /(?:^|\/l\/|\s)([a-z2-9]{12})(?![a-z0-9])/.exec(String(text ?? "").trim())?.[1] ?? null;

/** Without control characters, one line, and no longer than it may be: a cut text ends with "…". */
export function cleanText(value, max) {
  const text = String(value ?? "").replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, "").replace(/[\u0000-\u001f\u007f-\u009f\s]+/g, " ").trim();
  const letters = [...text];
  return letters.length <= max ? text : `${letters.slice(0, max - 1).join("").trimEnd()}…`;
}
// The same rule as private.ask_has_link.
const WEB_ADDRESS = /:\/\/|www\.|[a-z0-9-]\.(?:com|net|org|info|biz|io|co|me|ru|cn|xyz|top|site|online|shop|store|app|dev|link|click|ly|gl|gg|cc|tk|ml|live|page|web)(?:[^a-z]|$)/i;
/** A name for a person. One that holds a web address is no name, and the database refuses it. */
export function cleanName(value) {
  const name = cleanText(value, SHARED_LIMITS.name);
  return WEB_ADDRESS.test(name) ? "" : name;
}

const LETTERS = "abcdefghijklmnopqrstuvwxyz0123456789";
export function newItemId(random = (size) => globalThis.crypto.getRandomValues(new Uint8Array(size))) {
  return Array.from(random(12), (byte) => LETTERS[byte % 36]).join("");
}

const DAY = /^2\d{3}-\d{2}-\d{2}$/;
export function isDay(value) {
  if (typeof value !== "string" || !DAY.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
/** Today where the reader is, as 2027-01-05. */
export const dayOf = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
export function addDays(day, count) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}
function addMonths(day, count) {
  const [year, month, date] = day.split("-").map(Number);
  const last = new Date(Date.UTC(year, month + count, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 + count, Math.min(date, last))).toISOString().slice(0, 10);
}
/** The first date after today on which a repeating item comes back, counted from its own date. The 31st becomes the last day of a shorter month, and is the 28th from then on. */
export function nextDue(due, every, today) {
  const from = isDay(due) ? due : today;
  if (every === "day") return addDays(today > from ? today : from, 1);
  if (every === "weekday") {
    let next = addDays(today > from ? today : from, 1);
    while ([0, 6].includes(new Date(`${next}T00:00:00Z`).getUTCDay())) next = addDays(next, 1);
    return next;
  }
  for (let turn = 1; turn < 6000; turn += 1) {
    const next = every === "week" ? addDays(from, 7 * turn) : addMonths(from, (every === "year" ? 12 : 1) * turn);
    if (next > today) return next;
  }
  return addDays(today, 7);
}

/** Done for now. A repeating item is open again when its next date has come. */
export const isDone = (item, today) => Boolean(item.done) && !(item.every && item.due && item.due <= today);
/** The names on an item, in the order they were written. */
export const namesIn = (value) => [...new Set(String(value ?? "").split(/[,،、，;؛]/).map(cleanName).filter(Boolean))];
/** Names as they are kept: with commas, and none cut in half. */
export function cleanNames(value) {
  const names = Array.isArray(value) ? [...value] : namesIn(value);
  while (names.length && names.join(", ").length > SHARED_LIMITS.names) names.pop();
  return names.join(", ");
}
/** Several names on something that comes back take turns: the first one is on. */
export const turnsOf = (item) => { const names = item.every ? namesIn(item.person) : []; return names.length > 1 ? names : null; };
/** Whose it is now. */
export const personOf = (item) => turnsOf(item)?.[0] ?? item.person;
/** The changes that share out everything that comes back: all names on each, and each starts with another one. */
export function shareOut(items, names) {
  return items.filter((item) => item.every && !item.head).map((item, index) => ({ do: "set", id: item.id, person: cleanNames([...names.slice(index % names.length), ...names.slice(0, index % names.length)]) || null }));
}
/** The change that ticks an item, or takes the tick back. A turn is passed on, or handed back. */
export function tickChange(item, done, who, today) {
  const change = { do: "set", id: item.id, done, who: done ? who || null : null };
  const turns = turnsOf(item);
  if (turns) change.person = cleanNames(done ? [...turns.slice(1), turns[0]] : [turns.at(-1), ...turns.slice(0, -1)]);
  if (item.every && done) change.due = nextDue(item.due, item.every, today);
  if (item.every && !done && item.due > today) change.due = today;
  return change;
}

const byPlace = (a, b) => a.place - b.place || (a.id < b.id ? -1 : 1);
const FIELDS = ["place", "text", "person", "due", "every"];

/** The list as it is after these changes. */
export function applyChanges(list, changes, now = new Date().toISOString()) {
  let title = list.title;
  const items = new Map(list.items.map((item) => [item.id, item]));
  for (const change of changes) {
    if (change.do === "title") title = change.text;
    else if (change.do === "drop") items.delete(change.id);
    else if (change.do === "add") {
      if (items.has(change.id)) continue;
      const item = { id: change.id, place: change.place, text: change.text };
      for (const field of ["person", "due", "every"]) if (change[field]) item[field] = change[field];
      if (change.head) item.head = true;
      if (change.done) { item.done = now; if (change.who) item.who = change.who; }
      items.set(item.id, item);
    } else if (items.has(change.id)) {
      const item = { ...items.get(change.id) };
      for (const field of FIELDS) if (field in change) { if (change[field] === null) delete item[field]; else item[field] = change[field]; }
      if ("done" in change) {
        delete item.done;
        delete item.who;
        if (change.done) { item.done = now; if (change.who) item.who = change.who; }
      }
      items.set(item.id, item);
    }
  }
  return { ...list, title, items: [...items.values()].sort(byPlace) };
}

/** The changes that put these items at the end of a list. */
export function addChanges(items, after = 0, makeId = newItemId) {
  return items.map((item, index) => {
    const change = { do: "add", id: makeId(), place: after + index + 1, text: item.text };
    if (item.head) return { ...change, head: true };
    for (const field of ["person", "due", "every"]) if (item[field]) change[field] = item[field];
    if (item.every && !item.due) delete change.every;
    if (item.done) change.done = true;
    if (item.done && item.who) change.who = item.who;
    return change;
  });
}
/** The change that brings a removed item back as it was. */
export const returnChange = (item) => ({ ...addChanges([item], 0, () => item.id)[0], place: item.place });
export const lastPlace = (list) => list.items.reduce((most, item) => Math.max(most, item.place), 0);

/** The place that moves an item one step up (-1) or down (1) among these items, or null at the end. */
export function placeBeside(items, id, step) {
  const at = items.findIndex((item) => item.id === id);
  const near = items[at + step];
  if (at < 0 || !near) return null;
  const far = items[at + 2 * step];
  return far ? (near.place + far.place) / 2 : near.place + step;
}

/** What the database returned, in a shape a page can trust. */
export function parseSharedList(data) {
  if (!data || typeof data !== "object" || typeof data.title !== "string" || !data.title || !Array.isArray(data.items)) return null;
  const text = (value) => (typeof value === "string" && value ? value : undefined);
  const items = [];
  for (const raw of data.items) {
    if (!text(raw?.id) || !text(raw.text) || typeof raw.place !== "number") continue;
    const item = { id: raw.id, place: raw.place, text: raw.text };
    for (const field of ["person", "done", "who"]) if (text(raw[field])) item[field] = raw[field];
    if (isDay(raw.due)) item.due = raw.due;
    if (REPEATS.includes(raw.every)) item.every = raw.every;
    if (raw.head === true) item.head = true;
    items.push(item);
  }
  return { title: data.title, items: items.sort(byPlace), source: text(data.source) ?? "web", lang: text(data.lang) ?? "en" };
}

/** How often to look for other people's changes: quickly while somebody is here, seldom on a phone left open. */
export const lookAfter = (idleMs) => (idleMs < 120_000 ? 5_000 : idleMs < 900_000 ? 20_000 : 90_000);

/** Changes in the shape the database takes, or null when they are no such thing. The database checks each field. */
export function sentChanges(value) {
  if (!Array.isArray(value) || value.length > SHARED_LIMITS.changes || value.some((change) => !change || typeof change !== "object" || Array.isArray(change))) return null;
  const known = ["do", "id", "place", "text", "head", "person", "due", "every", "done", "who"];
  return value.map((change) => Object.fromEntries(known.filter((key) => key in change).map((key) => [key, change[key]])));
}
