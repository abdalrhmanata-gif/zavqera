"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { MISSED_COST_DEFAULTS, missedTaskCost, missedTaskSaving } from "../lib/missed-cost.mjs";
import { LocalizedText, useLanguage, useTranslate } from "./localized-text";

const CURRENCIES = ["USD", "EUR", "GBP", "NOK", "SEK", "DKK", "AED", "SAR"] as const;

/** The team's own numbers in; what missed tasks cost per month and per year out. */
export function MissedCostTool() {
  const language = useLanguage();
  const t = useTranslate();
  const [values, setValues] = useState({ ...MISSED_COST_DEFAULTS });
  const [currency, setCurrency] = useState<(typeof CURRENCIES)[number]>("USD");
  const result = useMemo(() => missedTaskCost(values), [values]);
  const saving = useMemo(() => missedTaskSaving(values, 50), [values]);

  const money = (n: number) => new Intl.NumberFormat(language, { style: "currency", currency, maximumFractionDigits: 0 }).format(n);
  const count = (n: number) => new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(n);

  const field = (key: keyof typeof values, label: string, max: number, step = 1) => <label>
    <span>{label}</span>
    <input type="number" inputMode="decimal" min={0} max={max} step={step} value={values[key]} onChange={(event) => setValues({ ...values, [key]: Number(event.target.value) })} />
  </label>;

  return <div className="work-report-tool">
    <div className="goal-starter goal-starter-paste work-report-form">
      <div className="work-report-fields">
        {field("tasks", t("Tasks per month"), 1_000_000)}
        {field("missedPercent", t("Share missed or late (%)"), 100, 0.5)}
        {field("minutesToFix", t("Minutes to fix one miss"), 10_000)}
        {field("hourlyCost", t("Cost of one hour of work"), 100_000)}
        {field("extraCost", t("Direct cost per miss (fine, refund, waste)"), 10_000_000)}
        <label><span><LocalizedText en="Currency" /></span>
          <select value={currency} onChange={(event) => setCurrency(event.target.value as (typeof CURRENCIES)[number])}>{CURRENCIES.map((code) => <option key={code} value={code}>{code}</option>)}</select>
        </label>
      </div>
      <p className="goal-starter-note"><LocalizedText en="Use your own numbers: nothing is assumed and nothing is sent anywhere." /></p>
    </div>

    <div className="work-report-preview">
      <div className="work-report missed-cost-result">
        <p className="missed-cost-big"><strong>{money(result.yearly)}</strong> <LocalizedText en="per year" /></p>
        <ul>
          <li>{count(result.missed)} <LocalizedText en="missed or late tasks a month" /></li>
          <li>{count(result.hours)} <LocalizedText en="hours of rework a month" /> ({count(result.yearlyHours)} <LocalizedText en="a year" />)</li>
          <li>{money(result.monthly)} <LocalizedText en="a month" />: {money(result.reworkCost)} <LocalizedText en="rework" /> + {money(result.directCost)} <LocalizedText en="direct cost" /></li>
          <li><LocalizedText en="Halving the misses would free" /> {money(saving.yearly)} <LocalizedText en="and" /> {count(saving.yearlyHours)} <LocalizedText en="hours a year." /></li>
        </ul>
        <p className="goal-starter-note"><LocalizedText en="How it is worked out: missed tasks × minutes to fix × hourly cost, plus missed tasks × direct cost, times 12." /></p>
        <footer><LocalizedText en="Made with ZAVQERA, free checklists and reports with proof:" /> {"zavqera.com"}</footer>
      </div>
      <div className="goal-starter-paste-row work-report-actions">
        <Link className="button" href="/app/start"><LocalizedText en="Make the next tasks happen with ZAVQERA" /> <span aria-hidden="true">→</span></Link>
        <button className="button button-quiet" type="button" onClick={() => window.print()}><LocalizedText en="Print or save as PDF" /></button>
      </div>
    </div>
  </div>;
}
