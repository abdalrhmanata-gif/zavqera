"use client";

import { useState } from "react";
import { PROMISE_LABELS as L, PROMISE_STATUSES, daysLate, daysLeft, promiseCounts, promiseSummary, sortedPromises, trackedPromises } from "../lib/promises.mjs";
import type { PromiseStatus, TrackedPromise } from "../lib/promises.mjs";

// The interactive part of /promises: the scoreboard doubles as a filter, and
// day counts are worked out in the reader's browser so they stay current.
// Every word comes from lib/promises.mjs.

function DayCount({ entry }: { entry: TrackedPromise }) {
  if (entry.status === "open") {
    return <p className="promise-days" suppressHydrationWarning><strong>{daysLeft(entry)}</strong> {L.daysLeft}</p>;
  }
  const late = daysLate(entry);
  if (late === 0) return null;
  const text = entry.outcomeDate ? L.daysLate : L.daysOverdue;
  return <p className="promise-days is-late" suppressHydrationWarning><strong>{late.toLocaleString("en-US")}</strong> {text}</p>;
}

function CopyLink({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);
  return <button type="button" className="promise-copy" onClick={async () => {
    const url = `${window.location.origin}/promises#${id}`;
    try { await navigator.clipboard.writeText(url); setCopied(true); } catch { window.location.hash = id; }
  }}>{copied ? L.copied : L.copyLink}</button>;
}

export function PromiseTracker() {
  const [filter, setFilter] = useState<PromiseStatus | "all">("all");
  const counts = promiseCounts();
  const sorted = sortedPromises();
  const shown = filter === "all" ? sorted : sorted.filter((entry) => entry.status === filter);

  return <>
    <section className="best-section" aria-labelledby="promise-score">
      <h2 id="promise-score">{L.scoreboard}</h2>
      <p className="promise-summary" suppressHydrationWarning>{L.summary(promiseSummary())}</p>
      <div className="promise-score" role="group" aria-label={L.filterLabel}>
        <button type="button" className="promise-chip" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
          <strong>{trackedPromises.length}</strong><span>{L.filterAll}</span>
        </button>
        {PROMISE_STATUSES.map((status) => <button type="button" key={status} className={`promise-chip status-${status}`} aria-pressed={filter === status} onClick={() => setFilter(status)} disabled={counts[status] === 0}>
          <strong>{counts[status]}</strong><span>{L.status[status]}</span>
        </button>)}
      </div>
    </section>

    <section className="promise-list">
      {shown.map((entry) => <article className="card promise-card" id={entry.id} key={entry.id}>
        <div className="promise-head">
          <p className="promise-company">{entry.company}</p>
          <span className={`promise-badge status-${entry.status}`}>{L.status[entry.status]}</span>
        </div>
        <h3>{entry.title}</h3>
        <DayCount entry={entry} />
        <dl className="promise-facts">
          <dt>{L.promised}</dt><dd>{entry.promised}</dd>
          <dt>{L.outcome}</dt><dd>{entry.outcome}</dd>
        </dl>
        {entry.note ? <p className="promise-note">{entry.note}</p> : null}
        <details className="promise-sources">
          <summary>{L.sources} ({entry.sources.length})</summary>
          <ul>{entry.sources.map(([label, href]) => <li key={href}><a href={href} rel="noopener nofollow" target="_blank">{label}</a></li>)}</ul>
        </details>
        <CopyLink id={entry.id} />
      </article>)}
    </section>
  </>;
}
