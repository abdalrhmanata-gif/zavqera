"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SLAP_LABELS as L, THINGS, dateText, friendDay, resultLine, shareMessage } from "../lib/slap-the-quit.mjs";
import { countMoment } from "./page-metrics";
import { createStage } from "./slap-the-quit-stage";
import type { StageEnd } from "./slap-the-quit-stage";

// The canvas, the words over it and the end card. Nothing is kept on the
// device: closing the page forgets the best date.

type Stage = ReturnType<typeof createStage>;

export function SlapTheQuitGame() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [mode, setMode] = useState<"wait" | "play" | "end">("wait");
  const [end, setEnd] = useState<StageEnd | null>(null);
  const [best, setBest] = useState(-1);
  const [friend, setFriend] = useState<number | null>(null);
  const [sound, setSound] = useState(true);
  const [shared, setShared] = useState("");
  // Other sites may show this page in a frame (next.config.mjs says which).
  // There, a link must not open inside the frame, where our other pages refuse to show.
  const [framed, setFramed] = useState(false);

  useEffect(() => {
    setFriend(friendDay(new URLSearchParams(window.location.search).get("f")));
    const inFrame = window.self !== window.top;
    setFramed(inFrame);
    if (inFrame) document.documentElement.classList.add("is-framed");
    if (!canvas.current) return;
    const made = createStage(canvas.current, {
      calm: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      onStart: () => { setMode("play"); setShared(""); },
      onEnd: (result) => { setEnd(result); setBest((value) => Math.max(value, result.day)); setMode("end"); countMoment("/slap-the-quit/finished"); },
    });
    stage.current = made;
    // Lets our own browser test play a round.
    if (navigator.webdriver) Object.assign(window, { slapTheQuit: made });
    return () => { made.stop(); stage.current = null; };
  }, []);

  useEffect(() => { if (mode === "end") heading.current?.focus({ preventScroll: true }); }, [mode]);

  function toggleSound() {
    stage.current?.sound(!sound);
    setSound(!sound);
  }

  async function share() {
    if (!end) return;
    const text = shareMessage(end.day, end.won);
    countMoment("/slap-the-quit/shared");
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
      setShared(L.copied);
    } catch {
      setShared(`${L.copyFailed}\n${text}`);
    }
  }

  const away = framed ? { target: "_blank", rel: "noopener" } : {};
  return <div className="slap-stage">
    <canvas ref={canvas} role="img" aria-label={L.canvasLabel} />
    {mode === "wait" && <div className="slap-intro">
      <h1>{L.title}</h1>
      <p>{friend === null ? L.lead : L.friend(friend)}</p>
    </div>}
    <button type="button" className="slap-sound" aria-pressed={sound} aria-label={sound ? L.soundOn : L.soundOff} onClick={toggleSound}>
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor" />
        {sound ? <path d="M15.500 9a4.200 4.200 0 0 1 0 6M18.300 6.500a8 8 0 0 1 0 11" /> : <path d="m16 9.500 5 5M21 9.500l-5 5" />}
      </svg>
    </button>
    {mode === "end" && end && <div className="slap-end">
      <div className="slap-card">
        <p className="slap-lasted">{end.won ? L.wonTitle : L.lasted}</p>
        <h2 ref={heading} tabIndex={-1}>{dateText(end.day)}</h2>
        <p className="slap-line">{resultLine(end.day, end.won)}</p>
        <p className="slap-quiet">{!end.won && end.lastLost >= 0 && `${L.lastStanding(THINGS[end.lastLost].name)} `}{L.numbers(end.slaps, end.best)}.{best > end.day && ` ${L.bestToday(best)}.`}</p>
        <button type="button" className="slap-main" onClick={() => stage.current?.again()}>{L.again}</button>
        <button type="button" className="slap-second" onClick={share}>{L.share}</button>
        {shared && <p className="slap-shared" role="status">{shared}</p>}
        <p className="slap-real">{L.real} <Link href="/who-quits-first?utm_source=slap-the-quit" prefetch={false} {...away}>{L.realLink}</Link></p>
      </div>
    </div>}
  </div>;
}
