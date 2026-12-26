"use client";

import { useState } from "react";
import { BUTTON_WORDS, DEFAULT_COLOR, buttonText, recipeButtonHtml, recipeLink, siteLine, textColor } from "../lib/recipe-button.mjs";
import type { RecipeMakerWords } from "../lib/recipe-button-words.mjs";
import { LIST_LANGUAGE_NAMES } from "../lib/shared-list-names.mjs";
import { countMoment } from "./page-metrics";

// Two ways to the same button: one line for a whole site, or one button for
// one recipe. Everything is written here in the browser; the counter only
// learns that something was copied, never of what. The page hands over its
// words, so that the browser loads one language and not all.
export function RecipeButtonMaker({ words: W, pageLang }: { words: RecipeMakerWords; pageLang: string }) {
  const [lang, setLang] = useState(pageLang);
  const [color, setColor] = useState(DEFAULT_COLOR);
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [items, setItems] = useState("");
  const look = { lang, color, text };
  const recipe = { ...look, title: title.trim() || W.exampleTitle, items: items.trim() ? items : W.exampleItems };

  return <>
    <section className="best-section recipe-look">
      <h2>{W.lookTitle}</h2>
      <div className="recipe-fields">
        <label><span>{W.lang}</span><select value={lang} onChange={(event) => setLang(event.target.value)}>
          {Object.keys(BUTTON_WORDS).map((code) => <option key={code} value={code}>{LIST_LANGUAGE_NAMES[code as keyof typeof LIST_LANGUAGE_NAMES]}</option>)}
        </select></label>
        <label><span>{W.text}</span><input value={text} onChange={(event) => setText(event.target.value)} maxLength={80} placeholder={buttonText("", lang)} dir="auto" /></label>
        <label><span>{W.color}</span><input type="color" value={color} onChange={(event) => setColor(event.target.value)} /></label>
      </div>
      <div className="recipe-preview">
        <a href={recipeLink({ title: W.exampleTitle, items: W.exampleItems, lang })} target="_blank" rel="noopener" style={{ background: color, color: textColor(color) }} dir="auto">{buttonText(text, lang)}</a>
        <p className="goal-starter-note">{W.previewHint}</p>
      </div>
    </section>

    <section className="best-section">
      <h2>{W.siteTitle}</h2>
      <p>{W.siteText}</p>
      <Code label={W.siteLabel} code={siteLine(look)} button={W.copyLine} words={W} moment="/recipe-button/site" main />
    </section>

    <section className="best-section">
      <h2>{W.oneTitle}</h2>
      <p>{W.oneText}</p>
      <div className="recipe-fields recipe-one">
        <label><span>{W.recipeName}</span><input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={90} placeholder={W.exampleTitle} dir="auto" /></label>
        <label><span>{W.ingredients}</span><textarea value={items} onChange={(event) => setItems(event.target.value)} rows={7} placeholder={W.exampleItems} dir="auto" /><small>{W.ingredientsHint}</small></label>
      </div>
      <Code label={W.htmlLabel} code={recipeButtonHtml(recipe)} button={W.copyHtml} words={W} moment="/recipe-button/one" />
      <Code label={W.linkLabel} code={recipeLink(recipe)} button={W.copyLink} words={W} moment="/recipe-button/one" />
    </section>
  </>;
}

function Code({ label, code, button, words: W, moment, main = false }: { label: string; code: string; button: string; words: RecipeMakerWords; moment: string; main?: boolean }) {
  const [message, setMessage] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setMessage(W.copied);
      countMoment(moment);
    } catch { setMessage(W.copyFailed); }
  }
  return <div className="recipe-code">
    <label><span>{label}</span><textarea readOnly value={code} rows={4} onFocus={(event) => event.currentTarget.select()} dir="ltr" spellCheck={false} /></label>
    <div><button type="button" className={main ? "button" : "button button-quiet"} onClick={() => void copy()}>{button}</button><span className="goal-starter-note" role="status">{message}</span></div>
  </div>;
}
