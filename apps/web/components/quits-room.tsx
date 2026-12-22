"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { FREE_PASSES, QUITS_LABELS as L, QUITS_PATH, board, daysText, inviteText, localDay, parseKey, playerEmoji, playerGoal, playerName, privateLink, reminderCalendar, shareText, slowestDay } from "../lib/who-quits-first.mjs";
import type { QuitRoom } from "../lib/who-quits-first.mjs";
import { countMoment } from "./page-metrics";
import { askQuits, copyText, forgetKey, saveKey, savedKey, sendText } from "./quits-client";
import { QuitsFriendsForm } from "./quits-join";

/** One room: who is still in, and the one button a player presses each day. */
export function QuitsRoom({ code, initial }: { code: string; initial: QuitRoom }) {
  const [room, setRoom] = useState(initial);
  const [key, setKey] = useState<string | null>(null);
  // The day is the player's own, so nothing is drawn before the browser is asked.
  const [days, setDays] = useState<{ today: string; slowest: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [leaving, setLeaving] = useState(false);
  const status = useRef<HTMLParagraphElement>(null);

  const refresh = useCallback(async () => {
    setDays({ today: localDay(), slowest: slowestDay() });
    const result = await askQuits<{ room: QuitRoom }>({ action: "look", code });
    if (result.room) setRoom(result.room);
  }, [code]);

  useEffect(() => {
    const fromLink = window.location.hash.slice(1);
    if (parseKey(fromLink)) {
      saveKey(code, fromLink);
      setKey(fromLink);
      // Out of the address bar, so that copying the address never gives the key away.
      window.history.replaceState(window.history.state, "", window.location.pathname);
    } else setKey(savedKey(code));
    setDays({ today: localDay(), slowest: slowestDay() });
    const look = () => { if (document.visibilityState === "visible") void refresh(); };
    document.addEventListener("visibilitychange", look);
    return () => document.removeEventListener("visibilitychange", look);
  }, [code, refresh]);

  if (!days) return <p className="quits-quiet" role="status">{L.working}</p>;

  const mine = parseKey(key);
  const rows = board(room.players, { meId: mine?.id ?? null, ...days });
  const me = rows.find((row) => row.isMe) ?? null;
  const still = rows.filter((row) => !row.out).length;

  async function tap() {
    if (!mine || busy) return;
    setBusy(true);
    setError("");
    const result = await askQuits<{ result: string }>({ action: "tap", code, secret: mine.secret, day: localDay() });
    if (result.result === "OK") countMoment(`${QUITS_PATH}/tapped`);
    else if (result.result !== "ALREADY") setError(L.errors[result.error ?? result.result ?? "UNAVAILABLE"] ?? L.errors.UNAVAILABLE);
    await refresh();
    setBusy(false);
    status.current?.focus();
  }

  async function say(how: "send" | "copy", text: string) {
    const outcome = how === "send" ? await sendText(text) : await copyText(text);
    setNote(outcome === "copied" ? L.copied : outcome === "failed" ? `${L.copyFailed}\n${text}` : "");
  }

  function remind() {
    if (!me || !key) return;
    const url = URL.createObjectURL(new Blob([reminderCalendar({ goal: playerGoal(me), code, key }, { origin: window.location.origin })], { type: "text/calendar;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "who-quits-first.ics";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function leave() {
    if (!mine || busy) return;
    setBusy(true);
    const result = await askQuits<{ left: boolean }>({ action: "leave", code, secret: mine.secret });
    if (result.error) { setError(L.errors[result.error] ?? L.errors.UNAVAILABLE); setBusy(false); return; }
    forgetKey(code);
    window.location.assign(QUITS_PATH);
  }

  return <div className="quits-room">
    {me && !me.out && <section className="quits-today">
      <p className="quits-goal">{playerGoal(me)}</p>
      {!me.doneToday && <button type="button" className="quits-main quits-tap" aria-disabled={busy} onClick={tap}>{busy ? L.working : L.tap}</button>}
      <p className="quits-status" ref={status} tabIndex={-1} role="status">{me.doneToday ? (me.taps === 1 ? L.tappedFirst : L.tapped) : L.passesLeft[me.passes]}</p>
    </section>}
    {me?.out && <section className="quits-today">
      <h2 ref={status} tabIndex={-1}>{L.outTitle}</h2>
      <p>{L.outText(me.taps)}</p>
      <Link className="quits-main" href={QUITS_PATH} prefetch={false}>{L.again}</Link>
    </section>}
    {!me && (room.world
      ? <section className="quits-today"><p>{L.watching}</p><Link className="quits-main" href={QUITS_PATH} prefetch={false}>{L.watchJoin}</Link></section>
      : <section className="quits-today"><h2>{L.joinTitle}</h2><p>{L.joinText}</p><QuitsFriendsForm code={code} /></section>)}
    <p className="quits-error" role="alert">{error}</p>

    <section className="quits-board">
      <h2>{room.world ? L.worldRoom : L.friendsRoom} <span>{L.left(still, rows.length)}</span></h2>
      <ol>{rows.map((row) => <li key={row.id} className={row.out ? "is-out" : row.isMe ? "is-me" : undefined}>
        <span className="quits-face" aria-hidden="true">{playerEmoji(row)}</span>
        <span className="quits-who"><strong><bdi>{playerName(row)}</bdi>{row.isMe && <em> ({L.you})</em>}</strong><small><bdi>{playerGoal(row)}</bdi></small></span>
        <span className="quits-count"><strong>{daysText(row.taps)}</strong>
          <small>{row.out ? L.rowOut : row.doneToday ? L.rowDone : L.rowWaiting}</small></span>
        {!row.out && <span className="quits-passes" role="img" aria-label={L.passMarks(row.missed)}>{Array.from({ length: FREE_PASSES }, (_, k) => <i key={k} className={k < row.missed ? "is-used" : undefined} />)}</span>}
      </li>)}</ol>
      {rows.length === 1 && me && <p className="quits-quiet">{room.world ? L.alone : L.aloneFriends}</p>}
      {rows.length > 1 && still === 1 && me && !me.out && <p className="quits-last">{L.lastOne}</p>}
    </section>

    {me && key && <>
      <section className="quits-actions">
        {!room.world && <button type="button" className="quits-second" onClick={() => { countMoment(`${QUITS_PATH}/shared`); void say("send", inviteText({ goal: playerGoal(me), code })); }}>{L.invite}</button>}
        {(room.world || me.taps > 0) && <button type="button" className="quits-second" onClick={() => { countMoment(`${QUITS_PATH}/shared`); void say("send", shareText({ me, still, total: rows.length, code, world: true })); }}>{L.share}</button>}
        {!me.out && <button type="button" className="quits-second" onClick={remind}>{L.reminder}</button>}
        {note && <p className="quits-note" role="status">{note}</p>}
        {!me.out && <p className="quits-quiet">{L.reminderNote}</p>}
      </section>
      <section className="quits-keep">
        <h2>{L.keepTitle}</h2>
        <p className="quits-quiet">{L.keepNote}</p>
        <button type="button" className="quits-second" onClick={() => void say("copy", privateLink(code, key, window.location.origin))}>{L.keep}</button>
        {leaving
          ? <div role="alert"><p>{L.leaveNote}</p><button type="button" className="quits-second" onClick={() => setLeaving(false)}>{L.stay}</button> <button type="button" className="quits-text" onClick={leave}>{busy ? L.working : L.leaveSure}</button></div>
          : <p><button type="button" className="quits-text" onClick={() => setLeaving(true)}>{L.leave}</button></p>}
      </section>
    </>}
  </div>;
}
