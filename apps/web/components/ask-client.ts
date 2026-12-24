import { isAskCode, isAskSecret } from "../lib/ask.mjs";

// What the two screens of "Ask someone" share: talking to /api/ask, and the
// list this browser keeps so that whoever asked can find the answer again.

const STORAGE = "zavqera-asks";
const KEPT = 30;
export type SavedAsk = { code: string; secret: string; what: string };

export function savedAsks(): SavedAsk[] {
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE) ?? "[]") as unknown;
    return Array.isArray(stored) ? stored.filter((item): item is SavedAsk => isAskCode(item?.code) && isAskSecret(item?.secret) && typeof item?.what === "string") : [];
  } catch { return []; }
}
function write(asks: SavedAsk[]) {
  try {
    if (asks.length) window.localStorage.setItem(STORAGE, JSON.stringify(asks.slice(0, KEPT)));
    else window.localStorage.removeItem(STORAGE);
  } catch { /* private mode: the link still shows the answer */ }
}
export const saveAsk = (ask: SavedAsk) => write([ask, ...savedAsks().filter((item) => item.code !== ask.code)]);
export const forgetAsk = (code: string) => write(savedAsks().filter((item) => item.code !== code));

/** The answer, or `{ error }` with one of the names in ASK_ERRORS. */
export async function callAsk<T>(body: Record<string, unknown>): Promise<Partial<T> & { error?: string }> {
  try {
    const response = await fetch("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return await response.json() as Partial<T> & { error?: string };
  } catch { return { error: "UNAVAILABLE" } as Partial<T> & { error?: string }; }
}
