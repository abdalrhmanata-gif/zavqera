// Arabic text for the preview cards (/api/og/*). The card renderer draws
// each character on its own, left to right, so Arabic would come out as
// separate letters in the wrong order. This does what a text engine would:
// picks each letter's joined form (Arabic Presentation Forms-B, which the
// card's Arabic font carries) and lays the line out in visual order. Only
// for drawing pictures: pages and emails use real text, never this.

// [isolated, final, initial, medial]; letters that only join on the right
// have no initial or medial form.
const FORMS = {
  "ء": [0xfe80], "آ": [0xfe81, 0xfe82], "أ": [0xfe83, 0xfe84], "ؤ": [0xfe85, 0xfe86],
  "إ": [0xfe87, 0xfe88], "ئ": [0xfe89, 0xfe8a, 0xfe8b, 0xfe8c], "ا": [0xfe8d, 0xfe8e],
  "ب": [0xfe8f, 0xfe90, 0xfe91, 0xfe92], "ة": [0xfe93, 0xfe94], "ت": [0xfe95, 0xfe96, 0xfe97, 0xfe98],
  "ث": [0xfe99, 0xfe9a, 0xfe9b, 0xfe9c], "ج": [0xfe9d, 0xfe9e, 0xfe9f, 0xfea0], "ح": [0xfea1, 0xfea2, 0xfea3, 0xfea4],
  "خ": [0xfea5, 0xfea6, 0xfea7, 0xfea8], "د": [0xfea9, 0xfeaa], "ذ": [0xfeab, 0xfeac], "ر": [0xfead, 0xfeae],
  "ز": [0xfeaf, 0xfeb0], "س": [0xfeb1, 0xfeb2, 0xfeb3, 0xfeb4], "ش": [0xfeb5, 0xfeb6, 0xfeb7, 0xfeb8],
  "ص": [0xfeb9, 0xfeba, 0xfebb, 0xfebc], "ض": [0xfebd, 0xfebe, 0xfebf, 0xfec0], "ط": [0xfec1, 0xfec2, 0xfec3, 0xfec4],
  "ظ": [0xfec5, 0xfec6, 0xfec7, 0xfec8], "ع": [0xfec9, 0xfeca, 0xfecb, 0xfecc], "غ": [0xfecd, 0xfece, 0xfecf, 0xfed0],
  "ف": [0xfed1, 0xfed2, 0xfed3, 0xfed4], "ق": [0xfed5, 0xfed6, 0xfed7, 0xfed8], "ك": [0xfed9, 0xfeda, 0xfedb, 0xfedc],
  "ل": [0xfedd, 0xfede, 0xfedf, 0xfee0], "م": [0xfee1, 0xfee2, 0xfee3, 0xfee4], "ن": [0xfee5, 0xfee6, 0xfee7, 0xfee8],
  "ه": [0xfee9, 0xfeea, 0xfeeb, 0xfeec], "و": [0xfeed, 0xfeee], "ى": [0xfeef, 0xfef0],
  "ي": [0xfef1, 0xfef2, 0xfef3, 0xfef4],
};
// Lam followed by an alef is one glyph: [isolated, final].
const LAM_ALEF = { "آ": [0xfef5, 0xfef6], "أ": [0xfef7, 0xfef8], "إ": [0xfef9, 0xfefa], "ا": [0xfefb, 0xfefc] };
const TATWEEL = "ـ";
const MARKS = /[ؐ-ًؚ-ٰٟۖ-ۭ]/g;
const RTL = /[֐-ࣿיִ-﷿ﹰ-﻿]/;
const LTR = /[A-Za-z0-9À-ɏ]/;
// Digits run left to right but do not decide a line's direction: "6 خطوات" is Arabic.
const STRONG_LTR = /[A-Za-z\u00c0-\u024f]/;

export function hasArabic(text) {
  return /[؀-ۿ]/.test(String(text ?? ""));
}

const joinsLeft = (char) => char === TATWEEL || (FORMS[char]?.length ?? 0) === 4;
const joinsRight = (char) => char === TATWEEL || Boolean(FORMS[char]) && char !== "ء";

/** Each Arabic letter in its joined form, still in reading order. */
export function shapeArabic(text) {
  const chars = [...String(text ?? "").replace(MARKS, "")];
  let out = "";
  for (let i = 0; i < chars.length; i += 1) {
    const char = chars[i];
    const forms = FORMS[char];
    if (!forms) {
      out += char;
      continue;
    }
    const previous = chars[i - 1];
    const joinedBefore = previous !== undefined && joinsLeft(previous);
    const next = chars[i + 1];
    if (char === "ل" && next && LAM_ALEF[next]) {
      out += String.fromCodePoint(LAM_ALEF[next][joinedBefore ? 1 : 0]);
      i += 1;
      continue;
    }
    const joinedAfter = forms.length === 4 && next !== undefined && joinsRight(next);
    const form = joinedBefore && joinedAfter ? 3 : joinedBefore ? 1 : joinedAfter ? 2 : 0;
    out += String.fromCodePoint(forms[form] ?? forms[joinedBefore ? 1 : 0] ?? forms[0]);
  }
  return out;
}

/**
 * One line in the order it is drawn, left to right. A line whose first
 * strong letter is Arabic is right to left: its runs are reversed, Arabic
 * runs letter by letter, while Latin words and numbers inside it keep
 * their own order ("ChatGPT", "2026").
 */
export function visualLine(text) {
  const shaped = shapeArabic(text);
  const first = [...shaped].find((char) => RTL.test(char) || STRONG_LTR.test(char));
  if (!first || !RTL.test(first)) return shaped;
  const runs = [];
  for (const char of shaped) {
    const kind = RTL.test(char) ? "rtl" : LTR.test(char) ? "ltr" : "neutral";
    const last = runs[runs.length - 1];
    if (last && last.kind === kind) last.text += char;
    else runs.push({ kind, text: char });
  }
  // Spaces and punctuation between two Latin runs belong to the Latin text.
  for (let i = 1; i < runs.length - 1; i += 1) {
    if (runs[i].kind === "neutral" && runs[i - 1].kind === "ltr" && runs[i + 1].kind === "ltr") runs[i].kind = "ltr";
  }
  const merged = [];
  for (const run of runs) {
    const last = merged[merged.length - 1];
    if (last && last.kind === "ltr" && run.kind === "ltr") last.text += run.text;
    else merged.push({ ...run });
  }
  const mirror = { "(": ")", ")": "(", "[": "]", "]": "[", "«": "»", "»": "«" };
  return merged.reverse().map((run) => (run.kind === "ltr" ? run.text : [...run.text].reverse().map((char) => mirror[char] ?? char).join(""))).join("");
}
