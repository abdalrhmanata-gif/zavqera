import { createClient } from "@supabase/supabase-js";
import type { QuitRoom, QuitTotals } from "../who-quits-first.mjs";
import { supabasePublishableKey, supabaseUrl } from "./config";

// "Who quits first?" knows no accounts, so its calls carry none: even someone
// who is signed in to ZAVQERA plays without the game being told.
export function quitsClient() {
  if (!supabaseUrl || !supabasePublishableKey) return null;
  return createClient(supabaseUrl, supabasePublishableKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
}

export async function readQuitRoom(code: string): Promise<QuitRoom | null | "unavailable"> {
  const client = quitsClient();
  if (!client) return "unavailable";
  const { data, error } = await client.rpc("quit_room", { p_code: code });
  if (error) return "unavailable";
  return (data as QuitRoom | null) ?? null;
}

export async function readQuitTotals(): Promise<QuitTotals | null> {
  const { data, error } = await quitsClient()?.rpc("quit_totals") ?? { data: null, error: null };
  return error ? null : (data as QuitTotals | null);
}
