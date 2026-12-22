"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { GOAL_MAX, NAME_MAX, QUITS_LABELS as L, QUITS_PATH, QUIT_KINDS, localDay, makeKey } from "../lib/who-quits-first.mjs";
import { countMoment } from "./page-metrics";
import { askQuits, saveKey, savedRooms } from "./quits-client";

async function join(body: Record<string, unknown>): Promise<string | null> {
  const result = await askQuits<{ code: string; id: number; secret: string }>({ action: "join", day: localDay(), ...body });
  if (result.error || !result.code || !result.id || !result.secret) return result.error ?? "UNAVAILABLE";
  const key = makeKey(result.id, result.secret);
  saveKey(result.code, key);
  countMoment(`${QUITS_PATH}/joined`);
  // The key travels in the address once, for browsers that keep nothing.
  window.location.assign(`${QUITS_PATH}/${result.code}#${key}`);
  // Joining a room one is already looking at only changes the part after #.
  if (window.location.pathname === `${QUITS_PATH}/${result.code}`) window.location.reload();
  return null;
}

/** Name and daily thing: opens a room for a group chat, or joins one by its code. */
export function QuitsFriendsForm({ code }: { code?: string }) {
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return <form className="quits-form" onSubmit={async (event) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const problem = await join({ code: code ?? null, name, goal });
    if (problem) { setError(L.errors[problem] ?? L.errors.UNAVAILABLE); setBusy(false); }
  }}>
    <label><span>{L.name}</span><input value={name} onChange={(event) => setName(event.target.value)} maxLength={NAME_MAX} required autoComplete="off" /></label>
    <label><span>{L.goal}</span><input value={goal} onChange={(event) => setGoal(event.target.value)} maxLength={GOAL_MAX} required placeholder={L.goalExample} autoComplete="off" /></label>
    <button type="submit" className={code ? "quits-main" : "quits-second"} aria-disabled={busy}>{busy ? L.working : code ? L.joinRoom : L.openRoom}</button>
    <p className="quits-error" role="alert">{error}</p>
  </form>;
}

/** The front door: one tap on a thing, one on the button, and you are in a room. */
export function QuitsJoin() {
  const [kind, setKind] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [rooms, setRooms] = useState<string[]>([]);
  useEffect(() => { setRooms(savedRooms()); }, []);

  async function start() {
    if (busy) return;
    if (kind === null) { setError(L.pickFirst); return; }
    setBusy(true);
    setError("");
    const problem = await join({ kind });
    if (problem) { setError(L.errors[problem] ?? L.errors.UNAVAILABLE); setBusy(false); }
  }

  return <>
    {rooms.length > 0 && <nav className="quits-rooms" aria-label={L.yourRooms}>
      <strong>{L.yourRooms}</strong>
      {rooms.map((code) => <Link key={code} href={`${QUITS_PATH}/${code}`} prefetch={false}>{L.roomLink(code)}</Link>)}
    </nav>}
    <section className="quits-door">
      <fieldset className="quits-kinds">
        <legend>{L.pick}</legend>
        {QUIT_KINDS.map((item, index) => <label key={item.label} className={index === kind ? "is-picked" : undefined}>
          <input type="radio" name="quit-kind" checked={index === kind} onChange={() => { setKind(index); setError(""); }} />
          <span aria-hidden="true">{item.emoji}</span>{item.label}
        </label>)}
      </fieldset>
      <button type="button" className="quits-main" aria-disabled={busy} onClick={start}>{busy ? L.working : L.joinWorld}</button>
      <p className="quits-error" role="alert">{error}</p>
      <p className="quits-quiet">{L.joinWorldNote}</p>
    </section>
    <section className="quits-friends">
      <h2>{L.friendsTitle}</h2>
      <p className="quits-quiet">{L.friendsNote}</p>
      <QuitsFriendsForm />
    </section>
  </>;
}
