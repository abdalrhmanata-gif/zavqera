"use client";

import { useEffect, useState } from "react";
import { HEADLINE_DAYS, MONTH_NAMES, QUIT_CHAT_URL, QUIT_LABELS as L, QUIT_PATH, QUIT_PROMPT, dayOf, monthLength, quitShareText } from "../lib/daily-quit.mjs";
import { dateText } from "../lib/slap-the-quit.mjs";
import { countMoment } from "./page-metrics";

// The parts of The Daily Quit that do something. Nothing a visitor picks or
// types is kept or sent anywhere: the counter hears only that a button was used.

/** The headline runs through a few dates and stops after three seconds. */
export function TurningDate() {
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    if (turn >= HEADLINE_DAYS.length - 1 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setTurn(turn + 1), 160 + turn * 75);
    return () => window.clearTimeout(timer);
  }, [turn]);
  const [date, rest] = L.headline(dateText(HEADLINE_DAYS[turn])).split(/(?<=:) /);
  // The question under it says the same to a screen reader, once.
  return <p className="quit-headline" aria-hidden="true"><span>{date}</span> {rest}</p>;
}

export function PrintButton() {
  const [opened, setOpened] = useState(false);
  function open() {
    countMoment(`${QUIT_PATH}/chatgpt`);
    // An app that opens on the link may drop the request, so it is on the clipboard too.
    navigator.clipboard?.writeText(QUIT_PROMPT).then(() => setOpened(true), () => undefined);
  }
  return <div className="quit-print">
    <a className="quit-button" href={QUIT_CHAT_URL} target="_blank" rel="noopener noreferrer" onClick={open}>{L.print}</a>
    <p role="status">{opened ? L.opened : L.printNote}</p>
  </div>;
}

export function CopyRequest() {
  const [note, setNote] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(QUIT_PROMPT);
      setNote(L.copied);
      countMoment(`${QUIT_PATH}/copied`);
    } catch {
      setNote(L.copyFailed);
    }
  }
  return <p className="quit-copy"><button type="button" className="quit-second" onClick={copy}>{L.copy}</button> <span role="status">{note}</span></p>;
}

export function SendDate() {
  const [month, setMonth] = useState(0);
  const [day, setDay] = useState(14);
  const [note, setNote] = useState("");
  const last = monthLength(month);
  const chosen = Math.min(day, last);

  async function send() {
    const text = quitShareText(dayOf(month, chosen));
    countMoment(`${QUIT_PATH}/shared`);
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ text });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setNote(L.shared);
    } catch {
      setNote(`${L.shareFailed}\n${text}`);
    }
  }

  return <div className="quit-date">
    <label><span>{L.month}</span>
      <select value={month} onChange={(event) => setMonth(Number(event.target.value))}>{MONTH_NAMES.map((name, k) => <option key={name} value={k}>{name}</option>)}</select>
    </label>
    <label><span>{L.day}</span>
      <select value={chosen} onChange={(event) => setDay(Number(event.target.value))}>{Array.from({ length: last }, (_, k) => <option key={k} value={k + 1}>{k + 1}</option>)}</select>
    </label>
    <button type="button" className="quit-second" onClick={send}>{L.share}</button>
    {note && <p role="status">{note}</p>}
  </div>;
}
