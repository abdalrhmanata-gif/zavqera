"use client";

import Link from "next/link";
import { useId, useMemo, useRef, useState, type ClipboardEvent } from "react";
import { LocalizedText, useLanguage, useTranslate } from "./localized-text";
import { GOAL_EXAMPLES, GOAL_MAX_LENGTH, GOAL_MIN_LENGTH } from "../lib/goal-plan.mjs";
import { PASTE_EXAMPLES, PASTE_MAX_LENGTH, parsePastedPlan } from "../lib/pasted-plan.mjs";
import { fill } from "../lib/i18n-core";
import { previewPastedPlan, savePlan } from "../app/app/start/actions";
import { PendingSubmitButton } from "./pending-submit-button";

/**
 * The goal box. "preview" (home page, /try) shows the plan first and needs no
 * account; "save" (an empty workspace) saves it straight away, since the
 * person is already signed in and asked for it. A plain form either way, so
 * it works before any script has loaded.
 */
export function GoalStarter({ mode, inputId = "goal", initialTab = "goal" }: { mode: "preview" | "save"; inputId?: string; initialTab?: "goal" | "paste" }) {
  const t = useTranslate();
  const language = useLanguage();
  const [tab, setTab] = useState<"goal" | "paste">(mode === "preview" ? initialTab : "goal");
  const [pasted, setPasted] = useState("");
  const pasteRef = useRef<HTMLTextAreaElement>(null);
  const tabsId = useId();
  // Counted as the visitor types, in the browser, with the same rules the
  // server uses: the number is a promise of what the next page shows.
  const found = useMemo(() => (pasted.trim() ? parsePastedPlan(pasted)?.steps.length ?? 0 : null), [pasted]);

  // A plan pasted into the one-line goal box would lose its lines: move it
  // to the plan box instead, where every line becomes a step.
  function catchPlan(event: ClipboardEvent<HTMLInputElement>) {
    if (mode !== "preview") return;
    const text = event.clipboardData.getData("text");
    if (text.split(/\n/).filter((line) => line.trim()).length < 2) return;
    event.preventDefault();
    setPasted(text.slice(0, PASTE_MAX_LENGTH));
    setTab("paste");
    window.setTimeout(() => pasteRef.current?.focus(), 0);
  }
  const fields = <>
    <label className="goal-starter-label" htmlFor={inputId}><LocalizedText en="What do you want to get done?" /></label>
    <div className="goal-starter-row">
      <input
        id={inputId}
        name="goal"
        required
        minLength={GOAL_MIN_LENGTH}
        maxLength={GOAL_MAX_LENGTH}
        autoComplete="off"
        enterKeyHint="go"
        onPaste={catchPlan}
        placeholder={t("e.g. Onboard a new employee")}
      />
      {mode === "preview"
        ? <button className="button" type="submit"><LocalizedText en="Get my plan" /> <span aria-hidden="true">→</span></button>
        : <PendingSubmitButton label="Create my plan" pendingLabel="Creating…" />}
    </div>
  </>;

  if (mode === "preview" && tab === "paste") {
    return <div className="goal-starter goal-starter-paste">
      <StarterTabs tab={tab} onChange={setTab} id={tabsId} />
      <div id={`${tabsId}-paste`} role="tabpanel" aria-labelledby={`${tabsId}-tab-paste`}><form action={previewPastedPlan}>
        <input type="hidden" name="lang" value={language} />
        <label className="goal-starter-label" htmlFor={`${inputId}-pasted`}><LocalizedText en="Paste a plan from ChatGPT, Claude, a document or an email" /></label>
        <textarea
          ref={pasteRef}
          id={`${inputId}-pasted`}
          name="pasted"
          required
          rows={5}
          maxLength={PASTE_MAX_LENGTH}
          value={pasted}
          onChange={(event) => setPasted(event.target.value)}
          placeholder={t("1. Write a budget\n2. Check the permits\n3. Find a location\n…")}
          dir={pasted ? "auto" : language === "ar" ? "rtl" : "ltr"}
        />
        <div className="goal-starter-paste-row">
          <span className="goal-starter-found" aria-live="polite">
            {found === null ? null : found >= 2
              ? fill(t("{count} steps found"), { count: found })
              : <LocalizedText en="Add at least two lines, one per step." />}
          </span>
          <button type="button" className="button button-quiet goal-starter-sample" onClick={() => { setPasted(PASTE_EXAMPLES[language] ?? PASTE_EXAMPLES.en); pasteRef.current?.focus(); }}>
            <LocalizedText en="Try an example" />
          </button>
          <PendingSubmitButton label="Turn it into steps" pendingLabel="Reading…" />
        </div>
      </form></div>
      <p className="goal-starter-note"><LocalizedText en="No AI, no account. Each line becomes a step you can give an owner, a due date and proof. Nothing is stored until you save it." /></p>
    </div>;
  }

  return <div className="goal-starter">
    {mode === "preview" && <StarterTabs tab={tab} onChange={setTab} id={tabsId} />}
    {mode === "preview"
      ? <form action="/try" method="get" role="search" aria-label={t("Turn a goal into a plan")}>{fields}</form>
      : <form action={savePlan}><input type="hidden" name="lang" value={language} />{fields}</form>}
    <p className="goal-starter-examples">
      <span><LocalizedText en="Try:" /></span>
      {GOAL_EXAMPLES.map((example) => {
        const goal = t(example.goal);
        return <Link key={example.goal} href={`/try?goal=${encodeURIComponent(goal)}`} prefetch={false}>{goal}</Link>;
      })}
    </p>
    <p className="goal-starter-note">
      {mode === "preview"
        ? <LocalizedText en="Free, no account needed. The plan comes from our guides and templates, not from AI." />
        : <LocalizedText en="It is saved to your workspace straight away. You can change every step." />}
    </p>
  </div>;
}

/** Two ways in: describe a goal, or bring a plan that already exists. */
function StarterTabs({ tab, onChange, id }: { tab: "goal" | "paste"; onChange: (tab: "goal" | "paste") => void; id: string }) {
  return <div className="goal-starter-tabs" role="tablist">
    <button type="button" role="tab" id={`${id}-tab-goal`} aria-selected={tab === "goal"} className={tab === "goal" ? "is-active" : undefined} onClick={() => onChange("goal")}>
      <LocalizedText en="Describe a goal" />
    </button>
    <button type="button" role="tab" id={`${id}-tab-paste`} aria-selected={tab === "paste"} className={tab === "paste" ? "is-active" : undefined} onClick={() => onChange("paste")}>
      <LocalizedText en="Paste a plan" /> <span className="goal-starter-new"><LocalizedText en="New" /></span>
    </button>
  </div>;
}
