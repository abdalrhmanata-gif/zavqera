import { parseLiveList } from "../live-list.mjs";
import type { LiveList } from "../live-list.mjs";
import { quitsClient } from "./quits";

// A live list knows no accounts, so its calls carry none.
export const listClient = quitsClient;

export async function readLiveList(code: string): Promise<LiveList | null | "unavailable"> {
  const client = listClient();
  if (!client) return "unavailable";
  const { data, error } = await client.rpc("read_live_list", { p_code: code });
  return error ? "unavailable" : parseLiveList(data);
}
