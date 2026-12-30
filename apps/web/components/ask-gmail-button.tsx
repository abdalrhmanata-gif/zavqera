"use client";

import { ASK_ADDON, ASK_PATH, ASK_WORDS } from "../lib/ask.mjs";
import { useTranslate } from "./localized-text";
import { countMoment } from "./page-metrics";

/** The way to our add-on in Google's store. */
export function AskGmailButton({ className }: { className: string }) {
  const t = useTranslate();
  return <a className={className} href={ASK_ADDON.store} target="_blank" rel="noopener noreferrer" onClick={() => countMoment(`${ASK_PATH}/gmail`)}>{t(ASK_WORDS.gmailAdd)}</a>;
}
