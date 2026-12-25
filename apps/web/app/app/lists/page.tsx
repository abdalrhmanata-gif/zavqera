import { AccountLists } from "../../../components/shared-list-account";
import { isSharedCode } from "../../../lib/shared-list.mjs";
import { LIST_WORDS_BY_LANG, listDirection } from "../../../lib/shared-list-words/index.mjs";
import { createSupabaseServerClient } from "../../../lib/supabase/server";
import { readListLanguage } from "../../../lib/supabase/shared-list";

// The shared lists somebody keeps in their account: the same links, on every
// device. A list stays everybody's; keeping it only says "do not delete it,
// and let me find it".

type Kept = { code: string; title: string; open: number };

export default async function AccountListsPage() {
  const lang = await readListLanguage();
  const W = LIST_WORDS_BY_LANG[lang];
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("my_shared_lists");
  const lists = (Array.isArray(data) ? data as Kept[] : []).filter((item) => isSharedCode(item?.code) && typeof item.title === "string");
  return <div className="container ask-page list-maker-page" lang={lang} dir={listDirection(lang)}>
    <header className="ask-head move-head"><h1>{W.mine}</h1></header>
    <AccountLists lists={lists} failed={Boolean(error)} words={W} />
  </div>;
}
