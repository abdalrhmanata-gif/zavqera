import { SHARED_LIMITS, SHARED_PATH, addChanges, isSharedCode, parseSharedList, sentChanges } from "../lib/shared-list.mjs";
import type { Change, LooseItem, SharedList } from "../lib/shared-list.mjs";
import { countMoment } from "./page-metrics";

// What the screens of a shared list have in common: talking to /api/lists,
// the lists this browser knows, and the copy of each list that is kept here
// so that it opens, and can be changed, without a connection.

const STORAGE = "zavqera-shared-lists";
const COPY = "zavqera-shared-list:";
/** The store of public/l/sw.js. */
const PAGES = "zavqera-lists-1";
/** `guest`: opened here by a link somebody sent, and nothing has been changed on it from here yet. */
export type KnownList = { code: string; title: string; guest?: boolean };
export type LocalCopy = { list: SharedList; waiting: Change[] };

export function knownLists(): KnownList[] {
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE) ?? "[]") as unknown;
    return Array.isArray(stored) ? stored.filter((item): item is KnownList => isSharedCode(item?.code) && typeof item?.title === "string") : [];
  } catch { return []; }
}
function write(lists: KnownList[]) {
  try {
    if (lists.length) window.localStorage.setItem(STORAGE, JSON.stringify(lists.slice(0, SHARED_LIMITS.lists)));
    else window.localStorage.removeItem(STORAGE);
    for (const { code } of lists.slice(SHARED_LIMITS.lists)) window.localStorage.removeItem(COPY + code);
  } catch { /* private mode: the link still works */ }
}
/** Puts lists at the top of the ones this browser knows, under the names they have now. */
export function rememberLists(lists: KnownList[]) {
  const before = knownLists();
  write([...lists.map((list) => ({ ...before.find((item) => item.code === list.code), ...list })), ...before.filter((item) => !lists.some((list) => list.code === item.code))]);
}
export function forgetSharedList(code: string) {
  write(knownLists().filter((item) => item.code !== code));
  try { window.localStorage.removeItem(COPY + code); } catch { /* private mode */ }
  // The page the worker kept for use without a connection holds the list too.
  if ("caches" in window) void caches.open(PAGES).then((kept) => kept.delete(`/l/${code}`)).catch(() => {});
}

export function readCopy(code: string): LocalCopy | null {
  try {
    const stored = JSON.parse(window.localStorage.getItem(COPY + code) ?? "null") as { list?: unknown; waiting?: unknown } | null;
    const list = parseSharedList(stored?.list);
    return list && { list, waiting: (sentChanges(stored?.waiting) ?? []) as Change[] };
  } catch { return null; }
}
export function writeCopy(code: string, copy: LocalCopy) {
  try { window.localStorage.setItem(COPY + code, JSON.stringify(copy)); } catch { /* private mode or full: the list itself is on the server */ }
}

/** The answer, or `{ error }`. UNAVAILABLE also stands for a phone without a connection. */
export async function callShared<T>(body: Record<string, unknown>): Promise<Partial<T> & { error?: string }> {
  try {
    const response = await fetch("/api/lists", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return await response.json() as Partial<T> & { error?: string };
  } catch { return { error: "UNAVAILABLE" } as Partial<T> & { error?: string }; }
}

/** Makes one list and remembers it here. */
export async function makeShared(title: string, items: readonly LooseItem[], via: string, lang: string): Promise<{ code: string } | { error: string }> {
  const made = await callShared<{ code: string; title: string }>({ action: "make", title, items: addChanges(items), via, lang });
  if (!made.code) return { error: made.error ?? "UNAVAILABLE" };
  rememberLists([{ code: made.code, title: made.title ?? title }]);
  countMoment(`${SHARED_PATH}/made`);
  return { code: made.code };
}

/** What to say about an error, as a key of the words. */
export const sharedError = (error: string): "errorFull" | "errorLink" | "errorBusy" | "errorUnavailable" => (error === "FULL" ? "errorFull" : error === "LINK" ? "errorLink" : error === "BUSY" ? "errorBusy" : "errorUnavailable");
