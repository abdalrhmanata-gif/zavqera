"use client";

import { useEffect, useRef, useState } from "react";
import { keepLists, leaveList } from "../app/app/lists/actions";
import { fill } from "../lib/i18n-core";
import { SHARED_PATH, codeInText } from "../lib/shared-list.mjs";
import type { ListWords } from "../lib/shared-list-words/index.mjs";
import { forgetSharedList, knownLists } from "./shared-list-client";

type AccountListsProps = { lists: { code: string; title: string; open: number }[]; failed: boolean; words: ListWords };

/** The lists of an account. The ones this browser already knows are brought in when the page opens: that is what "Save my lists" promised. */
export function AccountLists({ lists, failed, words: W }: AccountListsProps) {
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(failed);
  const brought = useRef(false);

  useEffect(() => {
    if (brought.current || failed) return;
    brought.current = true;
    const missing = knownLists().map((item) => item.code).filter((code) => !lists.some((list) => list.code === code));
    if (!missing.length) return;
    setBusy(true);
    void keepLists(missing).then((kept) => { setError(!kept); setBusy(false); });
  }, [failed, lists]);

  async function add(event: React.FormEvent) {
    event.preventDefault();
    const code = codeInText(link);
    const kept = code !== null && await keepLists([code]);
    setError(!kept);
    if (kept) setLink("");
  }

  return <>
    {lists.length === 0 && <p>{busy ? W.working : W.accountEmpty}</p>}
    <ul className="sl-kept">{lists.map((list) => <li key={list.code}>
      <a href={`/l/${list.code}`}><strong><bdi>{list.title}</bdi></strong><small>{list.open ? fill(W.left, { count: list.open }) : W.allDone}</small></a>
      <button type="button" className="ask-text" onClick={() => { forgetSharedList(list.code); void leaveList(list.code); }}>{W.accountLeave}</button>
    </li>)}</ul>
    <a className="ask-main" href={SHARED_PATH}>{W.own}</a>
    <form className="ask-form" onSubmit={(event) => void add(event)}>
      <p className="ask-hint">{W.accountHint}</p>
      <label><span>{W.accountLink}</span><input value={link} onChange={(event) => setLink(event.target.value)} inputMode="url" autoComplete="off" placeholder="https://zavqera.com/l/…" dir="ltr" /></label>
      <button type="submit" className="ask-second">{W.accountAdd}</button>
      <p className="ask-error" role="alert">{error && W.errorUnavailable}</p>
    </form>
  </>;
}
