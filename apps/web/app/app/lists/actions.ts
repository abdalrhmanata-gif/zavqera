"use server";

import { revalidatePath } from "next/cache";
import { isSharedCode } from "../../../lib/shared-list.mjs";
import { createSupabaseServerClient } from "../../../lib/supabase/server";

/** Keeps the lists whose links this person has. Returns whether it worked. */
export async function keepLists(codes: string[]): Promise<boolean> {
  const known = (Array.isArray(codes) ? codes : []).filter(isSharedCode).slice(0, 100);
  if (!known.length) return false;
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("keep_shared_lists", { p_codes: known });
  revalidatePath("/app/lists");
  return !error;
}

export async function leaveList(code: string): Promise<void> {
  if (!isSharedCode(code)) return;
  const supabase = await createSupabaseServerClient();
  await supabase.rpc("leave_shared_list", { p_code: code });
  revalidatePath("/app/lists");
}
