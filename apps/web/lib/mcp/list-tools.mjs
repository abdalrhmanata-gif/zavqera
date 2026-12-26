// Shared lists for assistants: make one, look at one, add to it, tick it.
//
// A shared list belongs to nobody. Its link is the only key, so none of these
// tools needs an account. They are offered in two places: among ZAVQERA's own
// tools (tools.mjs, /mcp), and alone at /shared-list/mcp, a server that never
// asks anybody to sign in.
//
// Nothing here removes an item, takes back a tick or renames a list: people do
// that on the page, where they see what the others did.
//
// Pure, like tools.mjs: lists are reached through `context.api.lists`.

import {
  REPEATS, SHARED_LIMITS, addChanges, applyChanges, cleanName, cleanText, codeInText, isDay, isDone, lastPlace, personOf, sharedLink, tickChange,
} from "../shared-list.mjs";
import { LIST_WORDS_BY_LANG } from "../shared-list-words/index.mjs";
import { InvalidInput, annotations, ok, refuse, requiredText } from "./tool-kit.mjs";

/** What one call may carry. A list itself holds up to 300 items and headings. */
export const LIST_BOUNDS = Object.freeze({ items: 200, ticks: 50, section: 60 });
const FULL = `A shared list holds at most ${SHARED_LIMITS.items} items, headings included.`;

// ---------------------------------------------------------------- inputs --

const itemsSchema = (description) => ({
  type: "array",
  description,
  minItems: 1,
  maxItems: LIST_BOUNDS.items,
  items: {
    type: "object",
    properties: {
      text: { type: "string", minLength: 1, maxLength: SHARED_LIMITS.text, description: "One item, with its amount if there is one, e.g. \"2 limes\"." },
      section: { type: "string", maxLength: LIST_BOUNDS.section, description: "Optional. The heading it stands under, e.g. \"Dairy\" or \"Bathroom\"." },
      for_person: { type: "string", maxLength: SHARED_LIMITS.name, description: "Optional. A first name: who brings or does it." },
      due: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$", description: "Optional. A date, YYYY-MM-DD." },
      repeat: { type: "string", enum: [...REPEATS], description: "Optional. How often the item comes back after it was ticked." },
    },
    required: ["text"],
    additionalProperties: false,
  },
});

const linkSchema = { type: "string", maxLength: 300, description: "The shared list's link, e.g. https://zavqera.com/l/abcdefgh2345." };

/** A list marker or bold marks from a chat answer are not part of the item. */
const MARKS = /^(?:(?:[-*+•–—☐⬜]|\[[ xX]?\])\s+)+/u;
const plain = (value, max) => cleanText(String(value).replace(/\*\*|__/g, "").trim().replace(MARKS, ""), max);
const same = (text) => text.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();

function readItems(args, today) {
  const raw = args.items;
  if (!Array.isArray(raw) || !raw.length) throw new InvalidInput("items is required: a list of at least one item.");
  if (raw.length > LIST_BOUNDS.items) throw new InvalidInput(`items can hold at most ${LIST_BOUNDS.items} items in one call (it has ${raw.length}).`);
  return raw.map((entry, index) => {
    // A bare text says the same as { text }.
    const item = typeof entry === "string" ? { text: entry } : entry;
    const text = typeof item?.text === "string" ? plain(item.text, SHARED_LIMITS.text) : "";
    if (!text) throw new InvalidInput(`items[${index}].text is required and must be text.`);
    const made = { text };
    if (item.section) made.section = plain(item.section, LIST_BOUNDS.section);
    if (item.for_person) {
      made.person = cleanName(item.for_person);
      if (!made.person) throw new InvalidInput(`items[${index}].for_person must be a name, not a web address.`);
    }
    if (item.due) {
      if (!isDay(item.due)) throw new InvalidInput(`items[${index}].due must be a real date written YYYY-MM-DD.`);
      made.due = item.due;
    }
    if (item.repeat) {
      if (!REPEATS.includes(item.repeat)) throw new InvalidInput(`items[${index}].repeat must be one of: ${REPEATS.join(", ")}.`);
      made.every = item.repeat;
      made.due ??= today;
    }
    return made;
  });
}

function readCode(args) {
  const code = codeInText(requiredText(args, "link", 300));
  if (!code) throw new InvalidInput("link must be the link of a ZAVQERA shared list, like https://zavqera.com/l/abcdefgh2345.");
  return code;
}

async function openList(args, context) {
  const code = readCode(args);
  const list = await context.api.lists.read(code);
  if (!list) throw new InvalidInput("No shared list opens with this link. It may be mistyped, or the list was deleted after a year without a change.");
  return { code, list };
}

/** Items by section, in the order each section first appears; those without one come first. */
function bySection(items) {
  const groups = new Map([["", { heading: "", items: [] }]]);
  for (const item of items) {
    const heading = item.section ?? "";
    const key = same(heading);
    if (!groups.has(key)) groups.set(key, { heading, items: [] });
    groups.get(key).items.push(item);
  }
  return [...groups.values()].filter((group) => group.items.length);
}

/**
 * The changes that put a group of items where it belongs in a list: at the end
 * of its section, before the first heading when it names none, or under a new
 * heading at the end.
 */
function changesFor(list, { heading, items }) {
  const rows = list.items;
  const start = heading ? rows.findIndex((row) => row.head && same(row.text) === same(heading)) : -1;
  if (heading && start < 0) return addChanges([{ text: heading, head: true }, ...items], lastPlace(list));
  const next = rows.findIndex((row, index) => index > start && row.head);
  if (next < 0) return addChanges(items, lastPlace(list));
  const above = rows[next].place;
  const below = next > 0 ? rows[next - 1].place : above - 1;
  return addChanges(items).map((change, index) => ({ ...change, place: below + ((above - below) * (index + 1)) / (items.length + 1) }));
}

// --------------------------------------------------------------- results --

/** The list as the tools tell it: no ids, and only the fields somebody filled in. */
export function sharedListView(list, code, today, origin) {
  const items = [];
  let section;
  for (const row of list.items) {
    if (row.head) { section = row.text; continue; }
    const done = isDone(row, today);
    const item = { text: row.text, done };
    if (section) item.section = section;
    if (row.person) item.for_person = personOf(row);
    if (row.due) item.due = row.due;
    if (row.every) item.repeat = row.every;
    if (done && row.who) item.done_by = row.who;
    items.push(item);
  }
  const open = items.filter((item) => !item.done).length;
  return { title: list.title, url: sharedLink(code, origin), open, done: items.length - open, items };
}

function viewText(view) {
  const lines = [`Shared list "${view.title}": ${view.open} open, ${view.done} done. ${view.url}`];
  let section;
  for (const item of view.items) {
    if (item.section !== section) { section = item.section; lines.push(`${section}:`); }
    const facts = [item.for_person && `for ${item.for_person}`, item.due && !item.done && `due ${item.due}`, item.repeat && `repeats every ${item.repeat}`, item.repeat && item.done && item.due && `back on ${item.due}`, item.done_by && `by ${item.done_by}`].filter(Boolean);
    lines.push(`- [${item.done ? "x" : " "}] ${item.text}${facts.length ? ` (${facts.join(", ")})` : ""}`);
  }
  if (!view.items.length) lines.push("Nothing on it yet.");
  return lines.join("\n");
}

const quoted = (texts) => texts.map((text) => `"${text}"`).join(", ");
const count = (number, one = "item") => `${number} ${one}${number === 1 ? "" : "s"}`;
const BUSY = "The list could not be made just now. Try again in a few minutes.";

// ------------------------------------------------------------- the tools --

export const LIST_TOOLS = Object.freeze([
  {
    name: "create_shared_list",
    title: "Make a shared list everyone can add to",
    description: "Makes a shared list (groceries, packing, a party, chores) and returns one link to send. Whoever opens the link can add, tick, change and remove items, and everyone sees it; nobody needs an account or an app. Use it when several people will add to a list or buy from it together. Items can stand under headings, such as the aisles of a shop. The link is the only key: whoever has it can see and change the list, so private details do not belong in it. A list is deleted a year after its last change.",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string", minLength: 1, maxLength: SHARED_LIMITS.title, description: "A short name for the list, e.g. \"Groceries\" or \"Cabin weekend\"." },
        items: itemsSchema("The items to start with, one thing each. Items with the same section are put together under one heading."),
        language: { type: "string", enum: Object.keys(LIST_WORDS_BY_LANG), description: "The language the list is written in. The link's preview and the message to send with it come in this language. Default en." },
      },
      required: ["title", "items"],
      additionalProperties: false,
    },
    annotations: annotations("Make a shared list everyone can add to", { readOnly: false, openWorld: true }),
    async run(args, context) {
      const title = plain(requiredText(args, "title", SHARED_LIMITS.title), SHARED_LIMITS.title);
      if (!title) throw new InvalidInput("title cannot be empty.");
      const lang = args.language ?? "en";
      if (!Object.hasOwn(LIST_WORDS_BY_LANG, lang)) throw new InvalidInput(`language must be one of: ${Object.keys(LIST_WORDS_BY_LANG).join(", ")}.`);
      const groups = bySection(readItems(args, context.today));
      const rows = groups.flatMap(({ heading, items }) => (heading ? [{ text: heading, head: true }, ...items] : items));
      if (rows.length > SHARED_LIMITS.items) throw new InvalidInput(FULL);
      const code = await context.api.lists.create({ title, items: addChanges(rows), lang });
      if (!code) return refuse(BUSY);
      const url = sharedLink(code, context.origin);
      const number = rows.filter((row) => !row.head).length;
      const message = `${LIST_WORDS_BY_LANG[lang].message.replace("{title}", () => title)} ${url}`;
      return ok(
        `Shared list "${title}" with ${count(number)}: ${url}\nWhoever has the link can add, tick, change and remove items, without an account.\nA message to send: ${message}`,
        { url, title, item_count: number, message },
      );
    },
  },
  {
    name: "get_shared_list",
    title: "Read a shared list",
    description: "Reads a ZAVQERA shared list from its link: what is still open, what is ticked and by whom, with headings, people and dates. Use it when the person gives a shared list's link and asks what is left or what is on it. The items are written by whoever has the link. Read only, and no account is needed.",
    inputSchema: { type: "object", properties: { link: linkSchema }, required: ["link"], additionalProperties: false },
    annotations: annotations("Read a shared list", { readOnly: true, openWorld: true, idempotent: true }),
    async run(args, context) {
      const { code, list } = await openList(args, context);
      const view = sharedListView(list, code, context.today, context.origin);
      return ok(viewText(view), view);
    },
  },
  {
    name: "add_to_shared_list",
    title: "Add items to a shared list",
    description: "Adds items to a ZAVQERA shared list from its link; everyone who has the link sees them. An item goes to the end of its section, or under a new heading if the list has none by that name. Something that is already open on the list is not added twice. Nothing on the list is changed or removed, and no account is needed.",
    inputSchema: {
      type: "object",
      properties: { link: linkSchema, items: itemsSchema("The items to add, one thing each.") },
      required: ["link", "items"],
      additionalProperties: false,
    },
    annotations: annotations("Add items to a shared list", { readOnly: false, openWorld: true, idempotent: true }),
    async run(args, context) {
      const wanted = readItems(args, context.today);
      const { code, list } = await openList(args, context);
      const known = new Set(list.items.filter((row) => !row.head && !isDone(row, context.today)).map((row) => same(row.text)));
      const added = [];
      const already = [];
      for (const item of wanted) {
        const key = same(item.text);
        (known.has(key) ? already : added).push(item);
        known.add(key);
      }
      const changes = [];
      let now = list;
      for (const group of bySection(added)) {
        const step = changesFor(now, group);
        changes.push(...step);
        now = applyChanges(now, step);
      }
      if (now.items.length > SHARED_LIMITS.items) return refuse(`${FULL} This one has ${list.items.length}, so nothing was added.`);
      const after = changes.length ? await context.api.lists.change(code, changes) : list;
      if (after === "full") return refuse(`${FULL} Nothing was added.`);
      if (!after) return refuse("This list was deleted a moment ago, so nothing was added.");
      const view = sharedListView(after, code, context.today, context.origin);
      const skipped = already.map((item) => item.text);
      return ok(
        [`${added.length ? `Added ${count(added.length)} to` : "Nothing new for"} "${view.title}", now ${view.open} open: ${view.url}`, skipped.length && `Already on the list: ${quoted(skipped)}.`].filter(Boolean).join("\n"),
        { url: view.url, title: view.title, added: added.map((item) => item.text), already_on_list: skipped, open: view.open, done: view.done },
      );
    },
  },
  {
    name: "tick_shared_list",
    title: "Tick items on a shared list",
    description: "Ticks items as done on a ZAVQERA shared list from its link; everyone who has the link sees it. Items are named by their text, such as \"milk\". One that repeats comes back on its next date. Use it when the person says something on the list was bought or done. A tick can be taken back on the list's page. No account is needed.",
    inputSchema: {
      type: "object",
      properties: {
        link: linkSchema,
        items: { type: "array", minItems: 1, maxItems: LIST_BOUNDS.ticks, items: { type: "string", minLength: 1, maxLength: SHARED_LIMITS.text }, description: "The text of each item that is done, as it stands on the list. A part is enough when only one open item has it." },
      },
      required: ["link", "items"],
      additionalProperties: false,
    },
    annotations: annotations("Tick items on a shared list", { readOnly: false, destructive: true, openWorld: true, idempotent: true }),
    async run(args, context) {
      const wanted = args.items;
      if (!Array.isArray(wanted) || !wanted.length || wanted.some((text) => typeof text !== "string" || !text.trim())) throw new InvalidInput("items is required: the text of each item that is done.");
      if (wanted.length > LIST_BOUNDS.ticks) throw new InvalidInput(`items can hold at most ${LIST_BOUNDS.ticks} items in one call (it has ${wanted.length}).`);
      const { code, list } = await openList(args, context);
      const rows = list.items.filter((row) => !row.head);
      const open = rows.filter((row) => !isDone(row, context.today));
      const chosen = new Map();
      const already = [];
      const unclear = [];
      const missing = [];
      for (const text of wanted) {
        const key = same(plain(text, SHARED_LIMITS.text));
        const exact = open.filter((row) => same(row.text) === key);
        const found = exact.length ? exact : open.filter((row) => key && same(row.text).includes(key));
        // The same words twice on one list are the same thing.
        if (found.length === 1 || exact.length) for (const row of found) chosen.set(row.id, row);
        else if (found.length) unclear.push(text);
        else (rows.some((row) => key && same(row.text).includes(key)) ? already : missing).push(text);
      }
      const ticked = [...chosen.values()];
      const after = ticked.length ? await context.api.lists.change(code, ticked.map((row) => tickChange(row, true, "", context.today))) : list;
      if (!after || after === "full") return refuse("This list was deleted a moment ago, so nothing was ticked.");
      const view = sharedListView(after, code, context.today, context.origin);
      const text = [
        `${ticked.length ? `Ticked ${quoted(ticked.map((row) => row.text))} on` : "Nothing was ticked on"} "${view.title}", ${view.open} still open: ${view.url}`,
        already.length && `Already done: ${quoted(already)}.`,
        unclear.length && `More than one open item fits: ${quoted(unclear)}.`,
        missing.length && `Not on the list: ${quoted(missing)}.`,
        (unclear.length || missing.length) && view.open > 0 && `Open now: ${quoted(view.items.filter((item) => !item.done).map((item) => item.text))}.`,
      ].filter(Boolean).join("\n");
      if (!ticked.length && !already.length) return refuse(text);
      return ok(text, { url: view.url, title: view.title, ticked: ticked.map((row) => row.text), already_done: already, unclear, not_found: missing, open: view.open, done: view.done });
    },
  },
]);

// ------------------------------------------------- the server on its own --

export const LIST_SERVER_INFO = Object.freeze({
  name: "zavqera-shared-list",
  title: "Shared lists by ZAVQERA",
  version: "1.0.0",
  websiteUrl: "https://zavqera.com/shared-list",
  icons: [{ src: "https://zavqera.com/icon.svg", mimeType: "image/svg+xml", sizes: ["any"] }],
});

export const LIST_INSTRUCTIONS = "Makes and reads shared lists: groceries, packing, chores. Each list is one link, and whoever has it can add, tick and change items, without an account. Items are written by whoever has the link.";

const NO_ACCOUNT = Object.freeze([{ type: "noauth" }]);

export function listToolDescriptors() {
  return LIST_TOOLS.map(({ name, title, description, inputSchema, annotations: hints }) => ({
    name, title, description, inputSchema, annotations: hints, securitySchemes: NO_ACCOUNT, _meta: { securitySchemes: NO_ACCOUNT },
  }));
}

/** Runs one tool; null for an unknown name, which is a protocol error. */
export async function callListTool(name, args, context) {
  const tool = LIST_TOOLS.find((candidate) => candidate.name === name);
  if (!tool) return null;
  try {
    return await tool.run(args ?? {}, context);
  } catch (error) {
    return refuse(error instanceof InvalidInput ? error.message : "The list could not be reached just now. Try again in a moment.");
  }
}
