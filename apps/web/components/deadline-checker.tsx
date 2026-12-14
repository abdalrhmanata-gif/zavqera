"use client";

import { useEffect, useState } from "react";
import { badgeColor, badgeMarkdown, parseRepo, scoreMilestones } from "../lib/deadline-check.mjs";
import { DEADLINE_LABELS as L, DEADLINE_STUDY as S } from "../lib/deadline-study.mjs";

// "Check your repository": reads a public repository's milestones straight
// from GitHub's public API in the reader's browser (nothing passes through
// ZAVQERA), scores them with the study's own rules and offers a badge.
// Every word comes from lib/deadline-study.mjs.

type Result = ReturnType<typeof scoreMilestones> & { repo: string; since: string | null };
type State = { kind: "idle" } | { kind: "loading" } | { kind: "error"; text: string } | { kind: "done"; result: Result };

async function fetchMilestones(repo: string) {
  const all: unknown[] = [];
  for (let page = 1; page <= 5; page += 1) {
    const response = await fetch(`https://api.github.com/repos/${repo}/milestones?state=all&per_page=100&page=${page}`, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (response.status === 404) throw new Error(L.check.notFound);
    if (response.status === 403 || response.status === 429) throw new Error(L.check.rateLimited);
    if (!response.ok) throw new Error(L.check.failed);
    const batch = await response.json();
    if (!Array.isArray(batch)) throw new Error(L.check.failed);
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all;
}

export function DeadlineChecker() {
  const [input, setInput] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const [copied, setCopied] = useState(false);

  async function run(value: string, since: string | null = null) {
    const repo = parseRepo(value);
    if (!repo) { setState({ kind: "error", text: L.check.badInput }); return; }
    setState({ kind: "loading" });
    setCopied(false);
    try {
      const all = (await fetchMilestones(repo)) as Array<{ due_on?: string | null }>;
      const milestones = since ? all.filter((m) => typeof m.due_on === "string" && m.due_on.slice(0, 10) >= since) : all;
      const result = { ...scoreMilestones(milestones as never[], Date.now()), repo, since };
      setState({ kind: "done", result });
      const url = new URL(window.location.href);
      url.searchParams.set("repo", repo);
      if (!since) url.searchParams.delete("since");
      window.history.replaceState(null, "", url);
    } catch (error) {
      setState({ kind: "error", text: error instanceof Error ? error.message : L.check.failed });
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const repo = params.get("repo");
    const since = params.get("since");
    if (repo) { setInput(repo); void run(repo, since && /^\d{4}-\d{2}-\d{2}$/.test(since) ? since : null); }
    // Run once, for links from a badge.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const result = state.kind === "done" ? state.result : null;
  const markdown = result && result.decided > 0 ? badgeMarkdown(result.repo, result.onTimePct) : "";

  return <section className="best-section deadline-check" id="check" aria-labelledby="deadline-check-title">
    <h2 id="deadline-check-title">{L.check.title}</h2>
    <p>{L.check.intro}</p>
    <form className="deadline-check-form" onSubmit={(event) => { event.preventDefault(); void run(input); }}>
      <label htmlFor="deadline-repo">{L.check.label}</label>
      <div className="deadline-check-row">
        <input id="deadline-repo" type="text" inputMode="url" autoComplete="off" spellCheck={false} placeholder={L.check.placeholder} value={input} onChange={(event) => setInput(event.target.value)} />
        <button className="button" type="submit" disabled={state.kind === "loading"}>{state.kind === "loading" ? L.check.loading : L.check.button}</button>
      </div>
    </form>
    <p className="guide-meta">{L.check.privacy}</p>

    <div aria-live="polite">
      {state.kind === "error" && <p className="deadline-check-error">{state.text}</p>}
      {result && result.decided === 0 && <p>{L.check.none(result.repo)}</p>}
      {result && result.decided > 0 && <div className="card deadline-result">
        <p className="deadline-result-repo">{result.repo}</p>
        {result.since && <p className="guide-meta">{L.check.sinceNote(result.since)}</p>}
        <p className="deadline-result-score"><strong>{result.onTimePct}%</strong> {L.check.scoreText(result.decided)}</p>
        <p>{L.check.compare(result.onTimePct ?? 0, S.overall.onTimePct)}</p>
        <dl className="promise-facts">
          <dt>{L.status.on_time}</dt><dd>{result.on_time}</dd>
          <dt>{L.status.late}</dt><dd>{result.late}</dd>
          <dt>{L.status.open_with_work}</dt><dd>{result.open_with_work}</dd>
          <dt>{L.status.done_not_closed}</dt><dd>{result.done_not_closed}</dd>
        </dl>
        <h3>{L.check.badgeTitle}</h3>
        <p>{L.check.badgeText}</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="deadline-badge-preview" src={`https://img.shields.io/badge/deadlines%20met-${result.onTimePct}%25-${badgeColor(result.onTimePct)}`} alt="" height={20} />
        <pre className="deadline-badge-code"><code>{markdown}</code></pre>
        <button type="button" className="button button-quiet" onClick={async () => {
          try { await navigator.clipboard.writeText(markdown); setCopied(true); } catch { setCopied(false); }
        }}>{copied ? L.check.copied : L.check.copy}</button>
      </div>}
    </div>
  </section>;
}
