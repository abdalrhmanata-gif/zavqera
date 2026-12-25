import { cookies, headers } from "next/headers";
import { LANGUAGE_COOKIE } from "../i18n";
import { parseSharedList } from "../shared-list.mjs";
import type { SharedList } from "../shared-list.mjs";
import { LIST_LANGUAGE_COOKIE } from "../shared-list-names.mjs";
import { listLanguage } from "../shared-list-words/index.mjs";
import type { ListLanguage } from "../shared-list-words/index.mjs";
import { quitsClient } from "./quits";

// A shared list knows no accounts, so its calls carry none.
export const sharedClient = quitsClient;

export async function readSharedList(code: string): Promise<SharedList | null | "unavailable"> {
  const client = sharedClient();
  if (!client) return "unavailable";
  const { data, error } = await client.rpc("read_shared_list", { p_code: code });
  return error ? "unavailable" : parseSharedList(data);
}

/** The reader's language. A chat that fetches a link's preview states none, and gets the one the list was made in. */
export async function readListLanguage(fallback?: string): Promise<ListLanguage> {
  const [store, asked] = await Promise.all([cookies(), headers()]);
  return listLanguage({ own: store.get(LIST_LANGUAGE_COOKIE)?.value, site: store.get(LANGUAGE_COOKIE)?.value, header: asked.get("accept-language"), fallback });
}
