"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { PAIRS_PER_DAY, SECONDS_PER_PAIR, TOOK_LONGER_LABELS, friendScore, gameNumber, lengthText, longerIndex, pairsOfDay, shareMessage } from "../lib/took-longer.mjs";
import type { GameLanguage, Pair } from "../lib/took-longer.mjs";
import { countMoment } from "./page-metrics";

// The daily game. Every word and every length comes from lib/took-longer.mjs.
// Nothing is kept on the device: closing the page forgets the score.

type Verdict = "" | "right" | "wrong" | "timeout";

export function TookLongerGame({ lang }: { lang: GameLanguage }) {
  const L = TOOK_LONGER_LABELS[lang];
  const [number, setNumber] = useState<number | null>(null);
  const [friend, setFriend] = useState<number | null>(null);
  const [pairs, setPairs] = useState<Pair[]>([]);
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [verdict, setVerdict] = useState<Verdict>("");
  const [timed, setTimed] = useState(true);
  const [shared, setShared] = useState("");
  const nextButton = useRef<HTMLButtonElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  // The date is the player's own, so it is read in the browser.
  useEffect(() => {
    setNumber(gameNumber());
    setFriend(friendScore(new URLSearchParams(window.location.search).get("f")));
  }, []);

  const playing = pairs.length > 0 && index < pairs.length;
  const finished = pairs.length > 0 && index >= pairs.length;
  const pair = playing ? pairs[index] : null;

  const answer = useCallback((choice: number) => {
    if (!pair || verdict) return;
    const right = choice === longerIndex(pair);
    setVerdict(choice < 0 ? "timeout" : right ? "right" : "wrong");
    setResults((list) => [...list, right]);
  }, [pair, verdict]);

  useEffect(() => {
    if (!pair || verdict || !timed) return;
    const timer = window.setTimeout(() => answer(-1), SECONDS_PER_PAIR * 1000);
    return () => window.clearTimeout(timer);
  }, [pair, verdict, timed, answer]);

  useEffect(() => { if (verdict) nextButton.current?.focus(); }, [verdict]);
  useEffect(() => { if (finished) { heading.current?.focus(); countMoment("/took-longer/finished"); } }, [finished]);

  function start(withClock: boolean) {
    // Read again: the page may have been open since yesterday.
    const today = gameNumber();
    setNumber(today);
    setPairs(pairsOfDay(today));
    setTimed(withClock);
    setIndex(0);
    setResults([]);
    setVerdict("");
    setShared("");
  }

  function next() {
    setVerdict("");
    setIndex((value) => value + 1);
    // On a small phone the Next button sits below the fold; bring the new
    // question back into view before its clock is noticed.
    board.current?.scrollIntoView({ block: "nearest" });
  }

  async function share() {
    const text = shareMessage({ number: number ?? 1, results, lang });
    countMoment("/took-longer/shared");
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

  if (finished) {
    const score = results.filter(Boolean).length;
    return <div className="took-longer">
      <section className="took-longer-end">
        <h2 className="took-longer-score" ref={heading} tabIndex={-1}><bdi>{score}/{pairs.length}</bdi></h2>
        <p className="took-longer-line">{L.results[score]}</p>
        <p className="took-longer-marks" aria-hidden="true">{results.map((ok) => (ok ? "✅" : "❌")).join("")}</p>
        <button type="button" className="took-longer-main" onClick={share}>{L.share}</button>
        {shared && <p className="took-longer-shared" role="status">{shared}</p>}
        <p className="took-longer-quiet">{L.tomorrow} <button type="button" className="took-longer-text" onClick={() => start(timed)}>{L.again}</button></p>
      </section>
      <p className="took-longer-pitch">{L.pitch} <Link href="/try" prefetch={false}>{L.pitchLink}</Link></p>
      <section className="took-longer-answers">
        <h2>{L.answers}</h2>
        <ol>{pairs.map((row) => <li key={row[0].id}>{row.map((thing, k) => <div key={thing.id} className={k === longerIndex(row) ? "is-longer" : undefined}>
          <span><strong>{thing.name[lang]}</strong> <small>{thing.what[lang]}</small></span>
          <span className="took-longer-length">{lengthText(thing, lang)}</span>
          <small className="took-longer-sources">{thing.sources.map(([name, url]) => <a key={url} href={url} target="_blank" rel="noopener noreferrer" lang="en" dir="ltr">{name}</a>)}</small>
        </div>)}</li>)}</ol>
        <p className="took-longer-quiet">{L.note}</p>
      </section>
    </div>;
  }

  if (!pair) {
    return <div className="took-longer took-longer-intro">
      {friend !== null && <p className="took-longer-friend">{L.friend(friend)}</p>}
      <p className="took-longer-lead">{L.lead}</p>
      <button type="button" className="took-longer-main" onClick={() => start(true)}>{L.start(number)}</button>
      <button type="button" className="took-longer-text" onClick={() => start(false)}>{L.untimed}</button>
    </div>;
  }

  const winner = longerIndex(pair);
  return <div className="took-longer" ref={board}>
    <div className="took-longer-dots" role="img" aria-label={L.progress(index + 1)}>
      {Array.from({ length: PAIRS_PER_DAY }, (_, k) => <i key={k} className={k < results.length ? (results[k] ? "is-right" : "is-wrong") : k === index ? "is-now" : undefined} />)}
    </div>
    <div className="took-longer-clock" aria-hidden="true">{timed && !verdict && <b key={index} style={{ animationDuration: `${SECONDS_PER_PAIR}s` }} />}</div>
    <h2 className="took-longer-question">{L.question}</h2>
    {pair.map((thing, k) => <button key={`${index}-${thing.id}`} type="button" className={`took-longer-choice took-longer-choice-${k}${verdict ? (k === winner ? " is-winner" : " is-loser") : ""}`} aria-disabled={Boolean(verdict)} onClick={() => answer(k)}>
      <span className="took-longer-emoji" aria-hidden="true">{thing.emoji}</span>
      <strong>{thing.name[lang]}</strong>
      <span>{thing.what[lang]}</span>
      <span className="took-longer-length">{verdict ? lengthText(thing, lang) : ""}</span>
    </button>)}
    <div className="took-longer-foot">
      <p role="status">{verdict && <>{L[verdict]}<span className="took-longer-hidden"> {pair[winner].name[lang]}: {L.longer}. {pair.map((thing) => `${thing.name[lang]}: ${lengthText(thing, lang)}`).join(". ")}</span></>}</p>
      {verdict && <button type="button" ref={nextButton} className="took-longer-main" onClick={next}>{index === pairs.length - 1 ? L.finish : L.next}</button>}
    </div>
  </div>;
}
