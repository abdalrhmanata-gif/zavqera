import { parseAsk } from "../ask.mjs";
import type { Ask } from "../ask.mjs";
import { quitsClient } from "./quits";

// "Ask someone" knows no accounts, so its calls carry none: the same bare
// client the game uses.
export const askClient = quitsClient;

export async function readAsk(code: string): Promise<Ask | null | "unavailable"> {
  const client = askClient();
  if (!client) return "unavailable";
  const { data, error } = await client.rpc("ask_read", { p_code: code });
  return error ? "unavailable" : parseAsk(data);
}
