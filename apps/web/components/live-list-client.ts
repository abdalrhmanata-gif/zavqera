import { LIST_PATH, isListCode } from "../lib/live-list.mjs";
import { countMoment } from "./page-metrics";

// What the screens of a live list share: talking to /api/live, the lists made
// in this browser, and the name somebody chose to tick with.

const STORAGE = "zavqera-lists";
const NAME = "zavqera-list-name";
const KEPT = 30;
export type SavedList = { code: string; title: string };

export function savedLists(): SavedList[] {
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE) ?? "[]") as unknown;
    return Array.isArray(stored) ? stored.filter((item): item is SavedList => isListCode(item?.code) && typeof item?.title === "string") : [];
  } catch { return []; }
}
function write(lists: SavedList[]) {
  try {
    if (lists.length) window.localStorage.setItem(STORAGE, JSON.stringify(lists.slice(0, KEPT)));
    else window.localStorage.removeItem(STORAGE);
  } catch { /* private mode: the link still works */ }
}
export const forgetList = (code: string) => write(savedLists().filter((item) => item.code !== code));

export function savedName() {
  try { return window.localStorage.getItem(NAME) ?? ""; } catch { return ""; }
}
export function saveName(name: string) {
  try { if (name) window.localStorage.setItem(NAME, name); else window.localStorage.removeItem(NAME); } catch { /* private mode */ }
}

/** The answer, or `{ error }` with one of the names in LIST_ERRORS. */
export async function callList<T>(body: Record<string, unknown>): Promise<Partial<T> & { error?: string }> {
  try {
    const response = await fetch("/api/live", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return await response.json() as Partial<T> & { error?: string };
  } catch { return { error: "UNAVAILABLE" } as Partial<T> & { error?: string }; }
}

/** Makes a list and opens it. Returns the name of the error when it could not. */
export async function makeList(body: Record<string, unknown>): Promise<string | null> {
  const made = await callList<{ code: string; title: string }>({ action: "make", ...body });
  if (made.error || !made.code) return made.error ?? "UNAVAILABLE";
  write([{ code: made.code, title: made.title ?? "" }, ...savedLists()]);
  countMoment(`${LIST_PATH}/made`);
  window.location.assign(`/p/${made.code}`);
  return null;
}
