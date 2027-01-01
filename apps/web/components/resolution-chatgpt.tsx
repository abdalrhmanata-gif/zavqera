"use client";

import { CHATGPT_PLUGIN_URL } from "../lib/assistant-links.mjs";
import { RESOLUTION_LABELS as L } from "../lib/resolutions.mjs";
import { countMoment } from "./page-metrics";

/** From the New Year pages to our plugin in ChatGPT: the request to paste, and the plugin's page. */
export function ResolutionChatGpt() {
  return <section className="best-section resolution-chatgpt">
    <h2>{L.chatgptTitle}</h2>
    <p>{L.chatgpt}</p>
    <blockquote>{L.chatgptAsk}</blockquote>
    <p>{L.chatgptAfter}</p>
    <a className="ask-second" href={CHATGPT_PLUGIN_URL} target="_blank" rel="noopener noreferrer" onClick={() => countMoment("/resolutions/chatgpt")}>{L.chatgptLink}</a>
  </section>;
}
