"use client";

import { CHATGPT_LISTS_URL } from "../lib/assistant-links.mjs";
import { SHARED_PATH } from "../lib/shared-list.mjs";
import type { ListWords } from "../lib/shared-list-words/index.mjs";
import { countMoment } from "./page-metrics";

/** The same list, made in a chat: the way to our plugin's page in ChatGPT. */
export function SharedListChatGpt({ words: W }: { words: ListWords }) {
  return <section className="sl-chatgpt">
    <p>{W.chatgptText}</p>
    <a className="ask-second" href={CHATGPT_LISTS_URL} target="_blank" rel="noopener noreferrer" onClick={() => countMoment(`${SHARED_PATH}/chatgpt`)}>{W.chatgpt}</a>
  </section>;
}
