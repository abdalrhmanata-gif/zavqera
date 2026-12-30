"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { fill } from "../lib/i18n-core";
import { SHARED_LIMITS, SHARED_PATH, codesInHash, listInLink, setLink } from "../lib/shared-list.mjs";
import type { SharedList } from "../lib/shared-list.mjs";
import { listsFrom, readImport, readWorkbook } from "../lib/shared-list-import.mjs";
import type { Found } from "../lib/shared-list-import.mjs";
import type { ListLanguage, ListWords } from "../lib/shared-list-words/index.mjs";
import { callShared, forgetSharedList, knownLists, makeShared, rememberLists, sharedError, writeCopy } from "./shared-list-client";
import type { KnownList } from "./shared-list-client";
import { countMoment } from "./page-metrics";
import { SharedListSend } from "./shared-list-send";

type MakerProps = { words: ListWords; lang: ListLanguage; via: "web" | "todo" | "planner" };

/** A name and some lines, a pasted table or a file in; one or more lists with their own links out. */
export function SharedListMaker({ words: W, lang, via }: MakerProps) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [file, setFile] = useState<{ name: string; found: Found | null } | null>(null);
  // A new number gives a new, empty file field: a browser keeps the old name in it otherwise.
  const [round, setRound] = useState(0);
  const [apart, setApart] = useState(false);
  const [skipDone, setSkipDone] = useState(true);
  const [checks, setChecks] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [mine, setMine] = useState<KnownList[]>([]);
  const [added, setAdded] = useState(0);
  const [filled, setFilled] = useState(false);

  // "3/4/2027" is March to an American and April to nearly everyone else.
  const typed = useMemo(() => (text.trim() ? readImport(text, { monthFirst: typeof navigator !== "undefined" && navigator.language === "en-US" }) : null), [text]);
  const found = file ? file.found : typed;
  const all = found?.sections.flatMap((section) => section.items) ?? [];
  const done = all.filter((item) => item.done).length;
  const inside = all.filter((item) => !(skipDone && item.done)).reduce((sum, item) => sum + (item.checks?.filter((check) => !(skipDone && check.done)).length ?? 0), 0);
  const several = (found?.sections.length ?? 0) > 1;
  const name = title.trim() || found?.title || "";
  const lists = found ? listsFrom(found, name, { apart: several && apart, done: !skipDone, checks }) : [];

  useEffect(() => {
    setMine(knownLists());
    // An assistant, or anybody, wrote a list into the link. It waits here for the button.
    const fillIn = () => {
      const given = listInLink(window.location.hash, window.location.search);
      if (!given) return false;
      const fromTrello = new URLSearchParams(window.location.search).get("utm_source") === "checklist-proof";
      window.history.replaceState(null, "", window.location.pathname);
      setFile(null);
      setText(given.items.join("\n"));
      // Assistants leave the name out, and a list needs one.
      setTitle(given.title || W.nameExample);
      setFilled(true);
      countMoment(`${SHARED_PATH}/filled`);
      if (fromTrello) countMoment(`${SHARED_PATH}/trello`);
      return true;
    };
    // The example on the page itself is such a link, and the page is already open.
    const again = () => { if (fillIn()) window.scrollTo({ top: 0 }); };
    window.addEventListener("hashchange", again);
    const stop = () => window.removeEventListener("hashchange", again);
    if (fillIn()) return stop;
    // Somebody sent several lists with one link. Their codes are after the #.
    const codes = codesInHash(window.location.hash);
    if (!codes.length) return stop;
    window.history.replaceState(null, "", window.location.pathname);
    void Promise.all(codes.map(async (code) => {
      const { list } = await callShared<{ list: SharedList }>({ action: "look", code });
      if (list) writeCopy(code, { list, waiting: [] });
      return list ? [{ code, title: list.title }] : [];
    })).then((seen) => {
      const lists = seen.flat();
      const known = knownLists();
      if (lists.length) rememberLists(lists.map((list) => (known.some((item) => item.code === list.code) ? list : { ...list, guest: true })));
      setAdded(lists.length);
      setMine(knownLists());
    });
    return stop;
  }, []);

  async function choose(chosen: File | undefined) {
    if (!chosen) return;
    setError("");
    try {
      const sheet = /\.xlsx$/i.test(chosen.name);
      const read = readImport(sheet ? await readWorkbook(await chosen.arrayBuffer()) : await chosen.text(), { monthFirst: navigator.language === "en-US" });
      setFile({ name: chosen.name, found: read });
      if (!title.trim()) setTitle((read?.title || chosen.name.replace(/\.\w+$/, "")).slice(0, SHARED_LIMITS.title));
    } catch {
      setFile(null);
      setError(W.fileBad);
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const wanted = lists.length ? lists : [{ title: name, items: [] }];
    if (wanted.some((list) => !list.title)) { setError(W.errorTitle); return; }
    setBusy(true);
    setError("");
    const from = new URLSearchParams(window.location.search).get("from") === "list" ? "list" : filled ? "link" : via;
    let code = "";
    // One after the other, and the last first, so that they stand here in their own order.
    for (const list of [...wanted].reverse()) {
      const made = await makeShared(list.title, list.items, from, lang);
      if ("error" in made) { setError(W[sharedError(made.error)]); setBusy(false); setMine(knownLists()); return; }
      code = made.code;
    }
    if (wanted.length === 1) { window.location.assign(`/l/${code}`); return; }
    setBusy(false);
    setFilled(false);
    setText("");
    setTitle("");
    setFile(null);
    setRound(round + 1);
    setMine(knownLists());
    document.getElementById("your-lists")?.scrollIntoView({ block: "start" });
  }

  // Planner gives a file, so there it comes first.
  const choice = <>
    <label className="sl-file"><span>{file ? <bdi>{file.name}</bdi> : W.file}</span><input key={round} type="file" accept=".xlsx,.csv,.txt,.md,.tsv,text/plain,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={(event) => void choose(event.target.files?.[0])} /></label>
    {file && <p className="ask-hint">{W.fileHint} <button type="button" className="ask-text" onClick={() => { setFile(null); setRound(round + 1); }}>{W.cancel}</button></p>}
  </>;
  const items = <label><span>{W.items}</span><textarea value={text} onChange={(event) => { setText(event.target.value); setFile(null); }} rows={6} placeholder={W.itemsExample} dir={text ? "auto" : undefined} disabled={Boolean(file)} /></label>;
  const what = (file || text.trim()) && <div className="sl-found" role="status">
    <p><strong>{all.length ? fill(W.found, { count: all.length }) : W.nothing}</strong></p>
    {several && <div className="sl-choice" role="radiogroup">
      <label><input type="radio" name="apart" checked={!apart} onChange={() => setApart(false)} /><span>{W.oneList}</span></label>
      <label><input type="radio" name="apart" checked={apart} onChange={() => setApart(true)} /><span>{fill(W.manyLists, { count: found?.sections.length ?? 0 })}</span></label>
    </div>}
    {done > 0 && <label><input type="checkbox" checked={skipDone} onChange={(event) => setSkipDone(event.target.checked)} /><span>{fill(W.skipDone, { count: done })}</span></label>}
    {inside > 0 && <label><input type="checkbox" checked={checks} onChange={(event) => setChecks(event.target.checked)} /><span>{fill(W.checks, { count: inside })}</span></label>}
    {file && all.length > 0 && <ul>{lists.flatMap((list) => list.items).slice(0, 6).map((item, index) => <li key={index} className={item.head ? "sl-head" : undefined}><bdi>{item.text}</bdi></li>)}{all.length > 6 && <li aria-hidden="true">…</li>}</ul>}
  </div>;
  const naming = !(several && apart) && <label><span>{W.name}</span><input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={SHARED_LIMITS.title} placeholder={found?.title || W.nameExample} autoComplete="off" dir={title ? "auto" : undefined} /></label>;
  const press = <>
    <button type="submit" className="ask-main" aria-disabled={busy}>{busy ? W.working : lists.length > 1 ? fill(W.makeMany, { count: lists.length }) : W.make}</button>
    <p className="ask-error" role="alert">{error}</p>
  </>;
  return <>
    <form className="ask-form sl-form" onSubmit={(event) => void submit(event)}>
      {/* A list that came in the link is ready: the button stands in sight, and the items under it. */}
      {filled ? <>{what}{naming}{press}{items}</> : <>
        {via === "planner" && choice}
        {items}
        {via !== "planner" && choice}
        {what}
        {naming}
        {press}
      </>}
    </form>
    {(mine.length > 0 || added > 0) && <section className="ask-mine" id="your-lists">
      <h2>{W.mine}</h2>
      {added > 0 && <p role="status"><strong>{fill(W.added, { count: added })}</strong></p>}
      <ul>{mine.map((item) => <li key={item.code} className="sl-mine">
        <a href={`/l/${item.code}`}><bdi>{item.title}</bdi></a>
        <button type="button" className="ask-text" aria-label={`${W.forget}: ${item.title}`} title={W.forget} onClick={() => { forgetSharedList(item.code); setMine(knownLists()); }}>{"×"}</button>
      </li>)}</ul>
      <p className="ask-hint">{W.mineHint}</p>
      {mine.length > 1 && <SendSeveral words={W} lists={mine} />}
      <KeepLists words={W} />
    </section>}
  </>;
}

/** Several lists with one link: which ones is the sender's to say, because not every list is for everybody. */
function SendSeveral({ words: W, lists }: { words: ListWords; lists: KnownList[] }) {
  const [left, setLeft] = useState<string[]>([]);
  const chosen = lists.filter((item) => !left.includes(item.code));
  return <details className="sl-all">
    <summary>{W.sendAll}</summary>
    <div className="sl-choice">{lists.map(({ code, title }) => <label key={code}>
      <input type="checkbox" checked={!left.includes(code)} onChange={(event) => setLeft(event.target.checked ? left.filter((item) => item !== code) : [...left, code])} /><span><bdi>{title}</bdi></span>
    </label>)}</div>
    {chosen.length > 0 && <SharedListSend words={W} link={setLink(chosen.map((item) => item.code))} />}
  </details>;
}

/** The one reason to make an account: the lists follow you. */
export function KeepLists({ words: W }: { words: ListWords }) {
  return <div className="sl-keep">
    <h2>{W.keepTitle}</h2>
    <p>{W.keepText}</p>
    <Link className="ask-second" href="/app/lists" prefetch={false}>{W.keepButton}</Link>
  </div>;
}
