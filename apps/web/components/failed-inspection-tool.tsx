"use client";

import { useEffect, useRef, useState } from "react";
import { CITIES, CURE_EMAIL, INSPECTION_PATH, INSPECTION_WORDS as W, WHO_MAX, fixList, foundPlaces, lastInspection, openCures, readMark, resultMark, searchName, shortDay } from "../lib/failed-inspection.mjs";
import type { Inspection, InspectionCity, InspectionPlace, ListLang } from "../lib/failed-inspection.mjs";
import { LIST_ERRORS } from "../lib/live-list.mjs";
import { makeList } from "./live-list-client";
import { countMoment } from "./page-metrics";

// The browser talks to the city's open data itself, so the name somebody
// types never passes through zavqera.com.

async function ask(url: string): Promise<unknown[] | null> {
  try {
    const response = await fetch(url, { credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(20000) });
    const rows = response.ok ? await response.json() as unknown : null;
    return Array.isArray(rows) ? rows : null;
  } catch { return null; }
}

/** Today where the restaurant is: a deadline that has passed there has passed. */
const todayIn = (city: InspectionCity) => new Intl.DateTimeFormat("en-CA", { timeZone: city === "nyc" ? "America/New_York" : "America/Chicago" }).format(new Date());

export function FailedInspectionTool() {
  const [city, setCity] = useState<InspectionCity>("nyc");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [found, setFound] = useState<{ places: InspectionPlace[]; more: boolean } | null>(null);
  const [inspection, setInspection] = useState<Inspection | null>(null);
  const [who, setWho] = useState<Record<number, string>>({});
  const [lang, setLang] = useState<ListLang>("en");
  const head = useRef<HTMLHeadingElement>(null);

  // A result somebody was sent: zavqera.com/failed-health-inspection#nyc-50012345
  useEffect(() => {
    const mark = readMark(window.location.hash);
    if (mark) { setCity(mark.city); void look(mark.city, mark.id); }
    // Only on arrival: the address is changed by this page itself afterwards.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (found || inspection) head.current?.focus(); }, [found, inspection]);

  async function find(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError(""); setFound(null); setInspection(null);
    if (!searchName(name)) { setError(W.short); return; }
    setBusy(true);
    const rows = await ask(CITIES[city].find(name));
    setBusy(false);
    if (!rows) { setError(W.broken); return; }
    const result = foundPlaces(city, rows);
    if (!result.places.length) { setError(W.none); return; }
    if (result.places.length === 1) { await look(city, result.places[0].id); return; }
    setFound(result);
  }

  async function look(where: InspectionCity, id: string) {
    setError(""); setBusy(true);
    const rows = await ask(CITIES[where].look(id));
    setBusy(false);
    if (!rows) { setError(W.broken); return; }
    const last = lastInspection(where, rows);
    if (!last) { setError(W.noInspection); return; }
    setWho({}); setFound(null); setInspection(last);
    window.history.replaceState(null, "", resultMark(where, id));
    countMoment(`${INSPECTION_PATH}/looked`);
  }

  async function make() {
    if (busy || !inspection) return;
    setBusy(true); setError("");
    const list = fixList(inspection, { lang, who, today: todayIn(city) });
    const problem = await makeList({ title: list.title, steps: list.steps.join("\n"), via: "inspection" });
    if (problem) { setError(LIST_ERRORS[problem] ?? LIST_ERRORS.UNAVAILABLE); setBusy(false); return; }
    countMoment(`${INSPECTION_PATH}/made`);
  }

  function again() {
    setInspection(null); setFound(null); setError(""); setName("");
    window.history.replaceState(null, "", window.location.pathname);
  }

  if (inspection) {
    const cures = openCures(inspection, todayIn(city));
    const names = Array.from(new Set(Object.values(who).map((person) => person.trim()).filter(Boolean)));
    return <section className="fix-result" aria-busy={busy}>
      <h2 ref={head} tabIndex={-1}><bdi>{inspection.place.name}</bdi></h2>
      <p className="fix-place">{inspection.place.address}</p>
      <p className="fix-score"><span>{W.inspected} {shortDay(inspection.date, "en", true)}</span>
        {inspection.score !== null && <b className={`fix-level fix-level-${inspection.level}`}>{inspection.score} {W.points} ({inspection.level})</b>}
        {inspection.result && <b className={`fix-level fix-level-${/^fail/i.test(inspection.result) ? "C" : /conditions/i.test(inspection.result) ? "B" : "A"}`}>{inspection.result}</b>}</p>
      {cures.length > 0 && <div className="fix-cure">
        <h3>{W.cureTitle}</h3>
        <p>{W.cureText.split(/(\{\w+\})/).map((part) => part === "{mail}" ? <a key={part} href={`mailto:${CURE_EMAIL}`}>{CURE_EMAIL}</a>
          : part === "{date}" ? <b key={part}>{shortDay(cures[0].cureBy ?? "", "en", true)}</b>
          : part === "{codes}" ? <b key={part}>{Array.from(new Set(cures.map((item) => item.code))).join(", ")}</b> : part)}</p>
      </div>}
      {inspection.items.length === 0 ? <p>{W.nothing}</p> : <>
        {city === "nyc" && <fieldset className="fix-choice"><legend>{W.lang}</legend>
          {([["en", "English"], ["es", "Español"]] as const).map(([value, label]) => <label key={value}><input type="radio" name="fix-lang" value={value} checked={lang === value} onChange={() => setLang(value)} />{label}</label>)}
        </fieldset>}
        <ol className="fix-items">{inspection.items.map((item, index) => <li key={`${item.code}-${index}`}>
          <p className="fix-do" lang={lang}>{item.fix[lang]}</p>
          <p className="fix-code"><span>{item.code}</span>{item.critical && <b>{city === "nyc" ? W.critical : W.priority}</b>}</p>
          <label><span className="visually-hidden">{W.who} {item.code}</span><input value={who[index] ?? ""} onChange={(event) => setWho({ ...who, [index]: event.target.value })} maxLength={WHO_MAX} placeholder={W.who} list="fix-names" autoComplete="off" /></label>
          <details><summary>{W.said}</summary><p>{item.said}</p></details>
        </li>)}</ol>
        <datalist id="fix-names">{names.map((person) => <option key={person} value={person} />)}</datalist>
        <button type="button" className="ask-main" aria-disabled={busy} onClick={() => void make()}>{busy ? W.working : W.make}</button>
        <p className="ask-hint">{W.makeHint}</p>
      </>}
      <p className="ask-error" role="alert">{error}</p>
      <p className="ask-hint">{W.careful}</p>
      <button type="button" className="ask-second" onClick={again}>{W.again}</button>
    </section>;
  }

  return <>
    <form className="ask-form" onSubmit={(event) => void find(event)}>
      <fieldset className="fix-choice"><legend>{W.city}</legend>
        {(Object.keys(CITIES) as InspectionCity[]).map((key) => <label key={key}><input type="radio" name="fix-city" value={key} checked={city === key} onChange={() => { setCity(key); setFound(null); setError(""); }} />{CITIES[key].name}</label>)}
      </fieldset>
      <label><span>{W.name}</span><input value={name} onChange={(event) => setName(event.target.value)} maxLength={60} required placeholder={W.nameExample} autoComplete="off" /></label>
      <button type="submit" className="ask-main" aria-disabled={busy}>{busy ? W.finding : W.find}</button>
      <p className="ask-error" role="alert">{error}</p>
    </form>
    {found && <section className="fix-found">
      <h2 ref={head} tabIndex={-1}>{W.pick}</h2>
      <ul>{found.places.map((place) => <li key={`${place.id}-${place.address}`}><button type="button" aria-disabled={busy} onClick={() => { if (!busy) void look(city, place.id); }}>
        <b><bdi>{place.name}</bdi></b><span>{place.address}</span><small>{W.inspected} {shortDay(place.last, "en", true)}</small>
      </button></li>)}</ul>
      {found.more && <p className="ask-hint">{W.more}</p>}
    </section>}
    <p className="ask-hint">{W.privacy}</p>
  </>;
}
