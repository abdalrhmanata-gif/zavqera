import { isRoomCode, parseKey } from "../lib/who-quits-first.mjs";

// What the game's two screens share: talking to /api/quits, and the one entry
// this browser keeps so a player can come back to their room.

const STORAGE = "zavqera-quits";

function read(): Record<string, string> {
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE) ?? "{}") as unknown;
    if (!stored || typeof stored !== "object") return {};
    return Object.fromEntries(Object.entries(stored).filter(([code, key]) => isRoomCode(code) && parseKey(key))) as Record<string, string>;
  } catch { return {}; }
}
function write(keys: Record<string, string>) {
  try {
    if (Object.keys(keys).length) window.localStorage.setItem(STORAGE, JSON.stringify(keys));
    else window.localStorage.removeItem(STORAGE);
  } catch { /* private mode: the private link still works */ }
}
export const savedRooms = () => Object.keys(read());
export const savedKey = (code: string) => read()[code] ?? null;
export const saveKey = (code: string, key: string) => write({ ...read(), [code]: key });
export function forgetKey(code: string) {
  const keys = read();
  delete keys[code];
  write(keys);
}

/** The answer, or `{ error }` with one of the names in QUITS_LABELS.errors. */
export async function askQuits<T>(body: Record<string, unknown>): Promise<Partial<T> & { error?: string }> {
  try {
    const response = await fetch("/api/quits", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return await response.json() as Partial<T> & { error?: string };
  } catch { return { error: "UNAVAILABLE" } as Partial<T> & { error?: string }; }
}

/** Shares through the phone's own sheet, or copies. False when neither worked. */
export async function sendText(text: string): Promise<"shared" | "copied" | "failed"> {
  if (typeof navigator.share === "function") {
    try { await navigator.share({ text }); return "shared"; }
    catch (error) { if (error instanceof DOMException && error.name === "AbortError") return "shared"; }
  }
  return copyText(text);
}
export async function copyText(text: string): Promise<"copied" | "failed"> {
  try { await navigator.clipboard.writeText(text); return "copied"; } catch { return "failed"; }
}
