import { listSource } from "../live-list.mjs";
import { isSharedCode, parseSharedList, sentChanges } from "../shared-list.mjs";
import { readSharedList, sharedClient } from "../supabase/shared-list";
import type { McpSharedLists } from "./list-tools.mjs";

/**
 * Shared lists for an assistant's tools. A list knows no accounts, so its
 * calls carry none, also when the person is signed in: `source` (which
 * assistant asked) is all that is kept about where a list was made.
 */
export function sharedLists(source: string): McpSharedLists {
  const client = () => {
    const ready = sharedClient();
    if (!ready) throw new Error("Supabase is not configured.");
    return ready;
  };
  return {
    async create({ title, items, lang }) {
      const { data, error } = await client().rpc("create_shared_list", { p_title: title, p_items: sentChanges(items), p_source: listSource(title, source), p_lang: lang });
      if (error) throw error;
      return isSharedCode(data) ? data : null;
    },
    async read(code) {
      const list = await readSharedList(code);
      if (list === "unavailable") throw new Error("The list could not be read.");
      return list;
    },
    async change(code, changes) {
      const { data, error } = await client().rpc("change_shared_list", { p_code: code, p_changes: sentChanges(changes) });
      if (error) throw error;
      if (!data) return null;
      if ((data as { error?: string }).error === "FULL") return "full";
      const list = parseSharedList(data);
      if (!list) throw new Error("The list could not be changed.");
      return list;
    },
  };
}
