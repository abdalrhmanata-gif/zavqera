"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CHATGPT_LISTS_URL } from "../lib/assistant-links.mjs";
import { fill } from "../lib/i18n-core";
import {
  REPEATS, SHARED_LIMITS, SHARED_PATH, addChanges, addDays, applyChanges, cleanName, cleanNames, cleanText, dayOf, isDone, lastPlace, lookAfter, namesIn, personOf, placeBeside, returnChange, shareOut, sharedLink, tickChange, turnsOf,
} from "../lib/shared-list.mjs";
import type { Change, LooseItem, Repeat, SharedItem, SharedList } from "../lib/shared-list.mjs";
import { headIn, readLines } from "../lib/shared-list-import.mjs";
import type { ListLanguage, ListWords } from "../lib/shared-list-words/index.mjs";
import { saveName, savedName } from "./live-list-client";
import { countMoment } from "./page-metrics";
import { callShared, forgetSharedList, knownLists, makeShared, readCopy, rememberLists, sharedError, writeCopy } from "./shared-list-client";
import { KeepLists } from "./shared-list-maker";
import { SendCopy } from "./shared-list-copy";
import { SharedListHome } from "./shared-list-home";
import { SharedListSend } from "./shared-list-send";

type ViewProps = { code: string; initial: SharedList | null; gone: boolean; words: ListWords; lang: ListLanguage; qr: { path: string; size: number } };

/** One list, held by everybody who has its link. It is drawn from what the server last said plus what still waits to be sent. */
export function SharedListView({ code, initial, gone: goneAtFirst, words: W, lang, qr }: ViewProps) {
  const [base, setBase] = useState(initial);
  const [waiting, setWaiting] = useState<Change[]>([]);
  const [gone, setGone] = useState(goneAtFirst);
  const [offline, setOffline] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [today, setToday] = useState("");
  const [first, setFirst] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [asking, setAsking] = useState<string | null>(null);
  const [nameless, setNameless] = useState(false);
  const [only, setOnly] = useState<string | null>(null);
  const [undo, setUndo] = useState<{ changes: Change[]; count: number } | null>(null);
  const [renaming, setRenaming] = useState(false);
  // The same two values for code that runs between two renders, and what the sender is doing.
  const now = useRef({ base: initial, waiting: [] as Change[], sending: false, single: false, touched: 0, counted: false, answered: false, copy: null as SharedList | null });

  const put = useCallback((next: { base?: SharedList; waiting?: Change[] }) => {
    const at = now.current;
    if (next.base) { at.base = next.base; setBase(next.base); }
    if (next.waiting) { at.waiting = next.waiting; setWaiting(next.waiting); }
    if (at.base) writeCopy(code, { list: at.base, waiting: at.waiting });
  }, [code]);

  /** Sends what waits, or looks when nothing does. What cannot be sent stays, and the next round tries again. */
  const sync = useCallback(async () => {
    const at = now.current;
    if (at.sending) return;
    at.sending = true;
    try {
      do {
        const batch = at.waiting.slice(0, at.single ? 1 : SHARED_LIMITS.changes);
        const seen = await callShared<{ list: SharedList }>(batch.length ? { action: "change", code, changes: batch } : { action: "look", code });
        if (seen.list) {
          at.answered = true;
          setOffline(false);
          // A look that was overtaken by a change would show an older list.
          if (batch.length || !at.waiting.length) put({ base: seen.list, waiting: at.waiting.slice(batch.length) });
        } else if (seen.error === "NOT_FOUND") { setGone(true); return; }
        else if (seen.error === "UNAVAILABLE" || !batch.length) {
          setOffline(true);
          // Then this page may have come from the device too, and hold an older list than the copy.
          if (!at.answered && at.copy) { put({ base: at.copy }); at.copy = null; }
          return;
        } else if (batch.length > 1) at.single = true; // One of them is refused: find it.
        else {
          put({ waiting: at.waiting.slice(1) });
          setError(W[sharedError(seen.error ?? "")]);
        }
      } while (at.waiting.length);
      at.single = false;
    } finally { at.sending = false; }
  }, [W, code, put]);

  const change = useCallback((changes: Change[]) => {
    if (!changes.length) return;
    const at = now.current;
    setError("");
    at.touched = Date.now();
    put({ waiting: [...at.waiting, ...changes] });
    if (!at.counted) {
      at.counted = true;
      countMoment(`${SHARED_PATH}/used`);
      // Once for each list and browser: somebody who was sent the link has done something on it.
      const mine = knownLists().find((item) => item.code === code);
      if (mine?.guest) {
        rememberLists([{ ...mine, guest: undefined }]);
        countMoment(`${SHARED_PATH}/joined`);
      }
    }
    void sync();
  }, [code, put, sync]);

  useEffect(() => {
    const at = now.current;
    const copy = readCopy(code);
    const known = knownLists().find((item) => item.code === code);
    setName(savedName());
    setToday(dayOf());
    // Known here and never opened: it was made a moment ago.
    setFirst(Boolean(known && !copy));
    at.copy = copy?.list ?? null;
    if (copy?.waiting.length) put({ waiting: copy.waiting });
    at.touched = Date.now();
    let timer = 0;
    const round = () => {
      window.clearTimeout(timer);
      setToday(dayOf());
      if (document.visibilityState === "visible") void sync();
      timer = window.setTimeout(round, lookAfter(Date.now() - at.touched));
    };
    const touch = () => {
      const slept = Date.now() - at.touched > 60_000;
      at.touched = Date.now();
      if (slept) round();
    };
    const wake = () => { if (document.visibilityState === "visible") { at.touched = Date.now(); round(); } };
    round();
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", wake);
    window.addEventListener("pointerdown", touch);
    window.addEventListener("keydown", touch);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("online", wake);
      window.removeEventListener("pointerdown", touch);
      window.removeEventListener("keydown", touch);
    };
  }, [code, put, sync]);

  const list = useMemo(() => base && applyChanges(base, waiting), [base, waiting]);
  const title = list?.title;
  // Whoever opens a list finds it again under "Your lists" in this browser.
  useEffect(() => {
    if (!title || gone) return;
    const known = knownLists().some((item) => item.code === code);
    rememberLists([{ code, title, ...(known ? {} : { guest: true }) }]);
  }, [code, gone, title]);
  useEffect(() => {
    if (!undo) return;
    const timer = window.setTimeout(() => setUndo(null), 9000);
    return () => window.clearTimeout(timer);
  }, [undo]);

  if (gone || !list) return <Gone code={code} gone={gone} words={W} lang={lang} />;

  const items = list.items;
  const plain = items.filter((item) => !item.head);
  const finished = plain.filter((item) => isDone(item, today));
  const left = plain.length - finished.length;
  const people = Array.from(new Set(plain.flatMap((item) => turnsOf(item) ?? (item.person ? [item.person] : [])))).sort();
  const repeating = plain.filter((item) => item.every);
  const shown = only && people.includes(only) ? only : null;
  const rows = withoutEmptyHeads(items.filter((item) => item.head || (!isDone(item, today) && (!shown || personOf(item) === shown))), plain.length === 0);

  function add(found: LooseItem[]) {
    const { base: before, waiting: sent } = now.current;
    if (!before || !found.length) return;
    change(addChanges(found.map((item) => (shown && !item.head ? { ...item, person: shown } : item)), lastPlace(applyChanges(before, sent))));
  }
  function tick(item: SharedItem) {
    const done = !isDone(item, today || dayOf());
    change([tickChange(item, done, name, today || dayOf())]);
    // Asked once. Whoever says no wants to shop, not to answer it at every tick.
    if (done && !name && !nameless) setAsking(item.id);
  }
  /** Next week's shopping is mostly this week's. What repeats keeps its next date; a date that has passed goes. */
  function openAll() {
    const day = today || dayOf();
    change(finished.filter((item) => !item.every).map((item) => ({ ...tickChange(item, false, name, day), ...(item.due && item.due < day ? { due: null } : {}) })));
    countMoment(`${SHARED_PATH}/again`);
    window.scrollTo({ top: 0 });
  }
  function remove(gone: SharedItem[]) {
    if (!gone.length) return;
    change(gone.map(({ id }) => ({ do: "drop" as const, id })));
    setUndo({ changes: gone.map(returnChange), count: gone.length });
    setOpen(null);
  }
  function named(who: string) {
    const ticked = items.find((item) => item.id === asking);
    setAsking(null);
    if (!who) { setNameless(true); return; }
    setName(who);
    saveName(who);
    if (ticked?.done) change([{ do: "set", id: ticked.id, done: true, who }]);
  }

  const send = <SharedListSend words={W} link={sharedLink(code)} title={list.title} first={first && !finished.length} qr={qr} />;
  const row = (item: SharedItem) => item.head
    ? <li key={item.id} className="sl-head"><h2><bdi>{item.text}</bdi></h2><button type="button" className="sl-more" aria-label={`${W.change}: ${item.text}`} aria-expanded={open === item.id} onClick={() => setOpen(open === item.id ? null : item.id)}>{"⋯"}</button>
      {open === item.id && <Edit code={code} item={item} items={rows} people={people} words={W} onChange={change} onRemove={() => remove([item])} onClose={() => setOpen(null)} />}</li>
    : <li key={item.id} className={isDone(item, today) ? "sl-done" : undefined}>
      <button type="button" role="checkbox" aria-checked={isDone(item, today)} className="live-tick" onClick={() => tick(item)}>
        <span className="live-box" aria-hidden="true">{isDone(item, today) ? "✓" : ""}</span>
        <span className="live-text"><span><bdi>{item.text}</bdi></span><Marks item={item} today={today} words={W} lang={lang} /></span>
      </button>
      <button type="button" className="sl-more" aria-label={`${W.change}: ${item.text}`} aria-expanded={open === item.id} onClick={() => setOpen(open === item.id ? null : item.id)}>{"⋯"}</button>
      {open === item.id && <Edit code={code} item={item} items={rows} people={people} words={W} onChange={change} onRemove={() => remove([item])} onClose={() => setOpen(null)} />}
    </li>;

  return <>
    <section className="sl-list">
      {renaming
        ? <Rename title={list.title} words={W} onSave={(text) => { if (text) change([{ do: "title", text }]); setRenaming(false); }} />
        : <h1><bdi>{list.title}</bdi></h1>}
      <p className="live-count" role="status">{plain.length > 0 && (left ? fill(W.left, { count: left }) : <><span aria-hidden="true">✓ </span>{W.allDone}</>)}</p>
      {offline && <p className="sl-offline" role="status">{W.offline}</p>}
      {plain.length > 0 && !left && <div className="sl-finish">
        {finished.some((item) => !item.every) && <><button type="button" className="ask-main" onClick={openAll}>{W.useAgain}</button><p>{W.useAgainHint}</p></>}
        <a className="ask-second" href={`${SHARED_PATH}?from=list`} onClick={() => countMoment(`${SHARED_PATH}/own`)}>{W.own}</a>
      </div>}
      {first && !finished.length && send}
      <Add words={W} onAdd={add} />
      {asking && <Who words={W} people={people} onName={named} />}
      <p className="ask-error" role="alert">{error}</p>
      {people.length > 1 && <div className="sl-people">{[null, ...people].map((person) => <button key={person ?? ""} type="button" aria-pressed={shown === person} onClick={() => setOnly(person)}><bdi>{person ?? W.everyone}</bdi></button>)}</div>}
      {plain.length === 0 && !rows.length && <p className="ask-hint">{W.empty}</p>}
      <ul className="live-steps sl-items">{rows.map(row)}</ul>
      {finished.length > 0 && <details className="sl-finished" open>
        <summary>{fill(W.doneTitle, { count: finished.length })}</summary>
        <ul className="live-steps sl-items">{[...finished].sort((a, b) => ((a.done ?? "") < (b.done ?? "") ? 1 : -1)).map(row)}</ul>
        <button type="button" className="ask-text" onClick={() => remove(finished.filter((item) => !item.every))}>{W.clear}</button>
      </details>}
      {!(first && !finished.length) && send}
      {repeating.length > 0 && <Turns words={W} names={people} onShare={(names) => change(shareOut(repeating, names))} />}
      {plain.length > 0 && <SendCopy words={W} code={code} list={list} ready={!waiting.length} />}
      <div className="sl-tools">
        <button type="button" className="ask-text" onClick={() => { setRenaming(true); window.scrollTo({ top: 0 }); }}>{W.rename}</button>
        <button type="button" className="ask-text" onClick={() => window.print()}>{W.print}</button>
      </div>
    </section>
    <SharedListHome words={W} />
    <section className="ask-turn">
      <KeepLists words={W} />
      <a className="ask-main" href={`${SHARED_PATH}?from=list`}>{W.own}</a>
      <a className="ask-second" href={CHATGPT_LISTS_URL} target="_blank" rel="noopener noreferrer" onClick={() => countMoment(`${SHARED_PATH}/chatgpt`)}>{W.chatgpt}</a>
    </section>
    <div className="ask-quiet">
      <p>{W.careful}</p>
      <p>{W.whoSees} <a href={`mailto:hello@zavqera.com?subject=${encodeURIComponent(`Report: list ${code}`)}`}>{W.report}</a></p>
    </div>
    {undo && <div className="sl-undo" role="status"><span>{fill(W.removed, { count: undo.count })}</span><button type="button" onClick={() => { change(undo.changes); setUndo(null); }}>{W.undo}</button></div>}
  </>;
}

/** Headings with nothing left under them are not shown, unless the list is nothing but headings. */
function withoutEmptyHeads(rows: SharedItem[], all: boolean) {
  return all ? rows : rows.filter((item, index) => !item.head || (rows[index + 1] && !rows[index + 1].head));
}

/** Under an item: for whom, when, how often, and who ticked it. Dates are the reader's own, so only in the browser. */
function Marks({ item, today, words: W, lang }: { item: SharedItem; today: string; words: ListWords; lang: string }) {
  const turns = turnsOf(item);
  if (!today) return item.person ? <small><bdi>{turns ? fill(W.turn, { name: turns[0] }) : item.person}</bdi></small> : null;
  const done = isDone(item, today);
  const date = (day: string) => new Intl.DateTimeFormat(lang, { weekday: "short", day: "numeric", month: "short", ...(day.slice(0, 4) === today.slice(0, 4) ? {} : { year: "numeric" }), timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));
  const marks: { key: string; text: string; late?: boolean }[] = [];
  if (done && item.who) marks.push({ key: "who", text: `✓ ${item.who}` });
  if (!done && item.person) marks.push({ key: "person", text: turns ? fill(W.turn, { name: turns[0] }) : item.person });
  if (item.due && (!done || item.every)) {
    const late = item.due < today && !done;
    marks.push({ key: "due", late, text: done ? fill(W.again, { date: date(item.due) }) : late ? fill(W.late, { date: date(item.due) }) : item.due === today ? W.today : item.due === addDays(today, 1) ? W.tomorrow : date(item.due) });
  }
  if (done && turns) marks.push({ key: "next", text: fill(W.next, { name: turns[0] }) });
  if (!done && item.every) marks.push({ key: "every", text: `↻ ${W[item.every]}` });
  // It has come back: who did it the last time, and when.
  if (!done && item.every && item.done) marks.push({ key: "last", text: `${fill(W.last, { date: date(dayOf(new Date(item.done))) })}${item.who ? ` · ${item.who}` : ""}` });
  return marks.length ? <small>{marks.map(({ key, text, late }) => <bdi key={key} className={late ? "sl-late" : undefined}>{text}</bdi>)}</small> : null;
}

function Add({ words: W, onAdd }: { words: ListWords; onAdd(items: LooseItem[]): void }) {
  const [text, setText] = useState("");
  const field = useRef<HTMLInputElement>(null);
  function take(value: string) {
    onAdd(readLines(value).flatMap((section) => (section.name ? [{ text: section.name, head: true }] : []).concat(section.items as never[])));
  }
  return <form className="sl-add" onSubmit={(event) => {
    event.preventDefault();
    const head = headIn(text);
    const item = cleanText(text, SHARED_LIMITS.text);
    if (item) onAdd([head ? { text: head, head: true } : { text: item }]);
    setText("");
    field.current?.focus();
  }}>
    <input ref={field} value={text} onChange={(event) => setText(event.target.value)} maxLength={SHARED_LIMITS.text} placeholder={W.add} aria-label={W.add} autoComplete="off" enterKeyHint="done" dir={text ? "auto" : undefined}
      onPaste={(event) => { const value = event.clipboardData.getData("text/plain"); if (/\S[\r\n]+\s*\S/.test(value)) { event.preventDefault(); take(value); } }} />
    <button type="submit">{W.addButton}</button>
  </form>;
}

function Who({ words: W, people, onName }: { words: ListWords; people: string[]; onName(name: string): void }) {
  const [who, setWho] = useState("");
  return <form className="live-detail sl-who" onSubmit={(event) => { event.preventDefault(); onName(cleanName(who)); }}>
    <label><span>{W.who}</span><input value={who} onChange={(event) => setWho(event.target.value)} maxLength={SHARED_LIMITS.name} autoComplete="given-name" dir={who ? "auto" : undefined} /></label>
    {people.length > 0 && <div className="sl-people">{people.map((person) => <button key={person} type="button" onClick={() => onName(person)}><bdi>{person}</bdi></button>)}</div>}
    <div><button type="submit" className="ask-second">{W.save}</button><button type="button" className="ask-text" onClick={() => onName("")}>{W.cancel}</button></div>
  </form>;
}

/** The names once, for everything that comes back. */
function Turns({ words: W, names: known, onShare }: { words: ListWords; names: string[]; onShare(names: string[]): void }) {
  const [text, setText] = useState<string | null>(null);
  const box = useRef<HTMLDetailsElement>(null);
  const names = namesIn(text ?? known.join(", "));
  return <details className="sl-all sl-copy" ref={box}>
    <summary>{W.turns}</summary>
    <p>{W.turnsText}</p>
    <form className="live-detail sl-turns" onSubmit={(event) => {
      event.preventDefault();
      if (names.length < 2) return;
      onShare(names);
      setText(null);
      if (box.current) box.current.open = false;
      window.scrollTo({ top: 0 });
    }}>
      <label><span>{W.turnsNames}</span><input value={text ?? known.join(", ")} onChange={(event) => setText(event.target.value)} maxLength={SHARED_LIMITS.names} placeholder={W.turnsExample} autoComplete="off" dir={text ? "auto" : undefined} /></label>
      <div><button type="submit" className="ask-second" aria-disabled={names.length < 2}>{W.turnsButton}</button></div>
    </form>
  </details>;
}

function Rename({ title, words: W, onSave }: { title: string; words: ListWords; onSave(title: string): void }) {
  const [text, setText] = useState(title);
  return <form className="live-detail sl-who" onSubmit={(event) => { event.preventDefault(); onSave(cleanText(text, SHARED_LIMITS.title)); }}>
    <label><span>{W.name}</span><input value={text} onChange={(event) => setText(event.target.value)} maxLength={SHARED_LIMITS.title} dir="auto" autoFocus /></label>
    <div><button type="submit" className="ask-second">{W.save}</button><button type="button" className="ask-text" onClick={() => onSave("")}>{W.cancel}</button></div>
  </form>;
}

type EditProps = { code: string; item: SharedItem; items: SharedItem[]; people: string[]; words: ListWords; onChange(changes: Change[]): void; onRemove(): void; onClose(): void };
function Edit({ code, item, items, people, words: W, onChange, onRemove, onClose }: EditProps) {
  const [text, setText] = useState(item.text);
  const [person, setPerson] = useState(item.person ?? "");
  const [due, setDue] = useState(item.due ?? "");
  const [every, setEvery] = useState<Repeat | "">(item.every ?? "");
  function save(event: React.FormEvent) {
    event.preventDefault();
    const next = { text: cleanText(text, SHARED_LIMITS.text) || item.text, person: cleanNames(person) || null, due: due || (every ? dayOf() : null), every: every || null };
    const changed = Object.fromEntries(Object.entries(next).filter(([key, value]) => value !== (item[key as keyof typeof next] ?? null)));
    if (Object.keys(changed).length) onChange([{ do: "set", id: item.id, ...changed }]);
    onClose();
  }
  const move = (step: 1 | -1) => { const place = placeBeside(items, item.id, step); if (place !== null) onChange([{ do: "set", id: item.id, place }]); };
  return <form className="live-detail sl-edit" onSubmit={save}>
    <label className="sl-wide"><span>{W.text}</span><input value={text} onChange={(event) => setText(event.target.value)} maxLength={SHARED_LIMITS.text} dir="auto" /></label>
    {!item.head && <>
      <label><span>{W.person}</span><input value={person} onChange={(event) => setPerson(event.target.value)} maxLength={SHARED_LIMITS.names} list={`people-${item.id}`} autoComplete="off" dir={person ? "auto" : undefined} /></label>
      <datalist id={`people-${item.id}`}>{people.map((one) => <option key={one} value={one} />)}</datalist>
      <label><span>{W.due}</span><input type="date" value={due} onChange={(event) => setDue(event.target.value)} min="2020-01-01" max="2099-12-31" /></label>
      <label><span>{W.every}</span><select value={every} onChange={(event) => setEvery(event.target.value as Repeat | "")}><option value="">{W.never}</option>{REPEATS.map((one) => <option key={one} value={one}>{W[one]}</option>)}</select></label>
      {every && <p className="ask-hint sl-wide">{W.turnsHint}</p>}
      {item.due && <a className="ask-text sl-calendar" href={`/l/${code}/calendar/${item.id}.ics`}>{W.calendar}</a>}
    </>}
    <div className="sl-wide">
      <button type="submit" className="ask-second">{W.save}</button>
      <button type="button" className="ask-text" onClick={onClose}>{W.cancel}</button>
      <button type="button" className="ask-text" onClick={onRemove}>{W.remove}</button>
      {items.some((one) => one.id === item.id) && <span className="sl-move">
        <button type="button" aria-label={W.up} title={W.up} onClick={() => move(-1)}>{"↑"}</button>
        <button type="button" aria-label={W.down} title={W.down} onClick={() => move(1)}>{"↓"}</button>
      </span>}
    </div>
  </form>;
}

/** The link leads nowhere, or the server cannot be reached and this device has no copy. A copy can become a new list. */
function Gone({ code, gone, words: W, lang }: { code: string; gone: boolean; words: ListWords; lang: ListLanguage }) {
  const [copy, setCopy] = useState<SharedList | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { const kept = readCopy(code); setCopy(kept && applyChanges(kept.list, kept.waiting)); }, [code]);
  async function again() {
    if (!copy) return;
    const made = await makeShared(copy.title, copy.items, "again", lang);
    if ("error" in made) { setError(W[sharedError(made.error)]); return; }
    forgetSharedList(code);
    window.location.assign(`/l/${made.code}`);
  }
  return <section className="ask-card">
    <h1>{gone ? W.goneTitle : W.errorUnavailable}</h1>
    {gone && <p>{W.goneText}</p>}
    {gone && copy && <><p>{W.goneCopy}</p><button type="button" className="ask-main" onClick={() => void again()}>{W.goneAgain}</button><p className="ask-error" role="alert">{error}</p></>}
    <a className={copy ? "ask-second" : "ask-main"} href={SHARED_PATH}>{W.own}</a>
  </section>;
}
