import { isAskCode } from "../ask.mjs";
import { askClient, readAsk } from "../supabase/ask";
import type { McpAsks } from "./ask-tools.mjs";

/**
 * Requests for an assistant's tools. They know no accounts, so the calls
 * carry none, also when the person is signed in. The key that deletes a
 * request is not handed to the assistant: it would stand in the conversation.
 */
export const asks: McpAsks = {
  async create({ asker, what, due, proof }) {
    const client = askClient();
    if (!client) throw new Error("Supabase is not configured.");
    const { data, error } = await client.rpc("ask_create", { p_asker: asker, p_what: what, p_proof: proof, p_due: due, p_via: "link" });
    if (error) throw error;
    const made = (data ?? {}) as { code?: string; error?: string };
    return isAskCode(made.code) ? { code: made.code } : { error: made.error === "LINK" ? "LINK" : "BUSY" };
  },
  async read(code) {
    const ask = await readAsk(code);
    if (ask === "unavailable") throw new Error("The request could not be read.");
    return ask;
  },
};
