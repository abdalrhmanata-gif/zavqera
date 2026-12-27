import { SITE_URL, cleanText, SHARED_LIMITS } from "./shared-list.mjs";

// /recipe-button: a shopping list button for recipe sites that are not on
// WordPress. The one-line version is public/recipe-button.js, which has to
// stand alone and holds the same words; test/recipe-button.test.mjs compares.
// The words of the page itself are in recipe-button-words.mjs.

export const RECIPE_BUTTON_SOURCE = "recipe-button";
export const DEFAULT_COLOR = "#0a7a72";
/**
 * public/recipe-button.js, served from Cloudflare: every page view of every
 * blog that uses it asks for it, and on our own host each request costs
 * credits. The same file at zavqera.com/recipe-button.js keeps working.
 */
export const BUTTON_FILE = "https://button.zavqera.com/recipe-button.js";

/** The words on the button, and what a screen reader adds. */
export const BUTTON_WORDS = Object.freeze({
  en: ["Make a shared shopping list", "(opens in a new tab)"],
  ar: ["أنشئ قائمة تسوق مشتركة", "(تُفتح في علامة تبويب جديدة)"],
  da: ["Lav en delt indkøbsliste", "(åbner i en ny fane)"],
  de: ["Gemeinsame Einkaufsliste erstellen", "(öffnet sich in einem neuen Tab)"],
  es: ["Crear una lista de compras compartida", "(se abre en una pestaña nueva)"],
  fr: ["Créer une liste de courses partagée", "(s’ouvre dans un nouvel onglet)"],
  it: ["Crea una lista della spesa condivisa", "(si apre in una nuova scheda)"],
  ja: ["共有の買い物リストを作る", "（新しいタブで開きます）"],
  nb: ["Lag en delt handleliste", "(åpnes i en ny fane)"],
  nl: ["Maak een gedeelde boodschappenlijst", "(opent in een nieuw tabblad)"],
  pl: ["Utwórz wspólną listę zakupów", "(otwiera się w nowej karcie)"],
  pt: ["Criar uma lista de compras compartilhada", "(abre em uma nova aba)"],
  sv: ["Gör en delad inköpslista", "(öppnas i en ny flik)"],
  tr: ["Ortak alışveriş listesi oluştur", "(yeni sekmede açılır)"],
});
/** Languages whose shared list has an address of its own. In English and Arabic the page answers in the reader's language. */
const LIST_PAGES = ["da", "de", "es", "fr", "it", "ja", "nb", "nl", "pl", "pt", "sv", "tr"];

export const listPage = (lang) => `${SITE_URL}${LIST_PAGES.includes(lang) ? `/${lang}` : ""}/shared-list?utm_source=${RECIPE_BUTTON_SOURCE}`;
export const safeColor = (color) => (/^#[0-9a-f]{6}$/i.test(String(color ?? "")) ? String(color).toLowerCase() : DEFAULT_COLOR);
export const buttonText = (text, lang) => cleanText(text, 80) || (BUTTON_WORDS[lang] ?? BUTTON_WORDS.en)[0];

/** Black or white, whichever reads better on this color. */
export function textColor(color) {
  const safe = safeColor(color);
  const light = [0.2126, 0.7152, 0.0722].reduce((sum, weight, place) => {
    const part = parseInt(safe.slice(1 + 2 * place, 3 + 2 * place), 16) / 255;
    return sum + weight * (part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4);
  }, 0);
  return light > 0.179 ? "#000000" : "#ffffff";
}

const escape = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** What encodeURIComponent leaves alone and an attribute, an editor or a chat could trip over. */
const encode = (text) => encodeURIComponent(text).replace(/[!'()*]/g, (sign) => `%${sign.charCodeAt(0).toString(16).toUpperCase()}`);

/** The ingredients as lines: one each, a line that ends with ":" is a heading. */
export const ingredientLines = (text) => String(text ?? "").split(/\r\n|\r|\n/).map((line) => cleanText(line.replace(/\|/g, "/").replace(/^\s*[-*•▢☐]\s+/, ""), SHARED_LIMITS.text)).filter(Boolean).slice(0, SHARED_LIMITS.items);

/** The link behind one recipe's button, or "" without ingredients. */
export function recipeLink({ title, items, lang }) {
  const lines = ingredientLines(items);
  return lines.length ? `${listPage(lang)}#title=${encode(cleanText(title, SHARED_LIMITS.title))}&items=${lines.map(encode).join("%7C")}` : "";
}

/** The button for one recipe as HTML that works anywhere, with no script. */
export function recipeButtonHtml({ title, items, lang, color, text }) {
  const link = recipeLink({ title, items, lang });
  if (!link) return "";
  const back = safeColor(color);
  const style = `display:inline-block;max-width:100%;box-sizing:border-box;padding:12px 20px;border-radius:6px;background:${back};color:${textColor(back)};font-size:16px;font-weight:600;line-height:1.3;text-align:center;text-decoration:none`;
  return `<div class="zavqera-list"><a href="${escape(link)}" target="_blank" rel="nofollow noopener" style="${style}">${escape(buttonText(text, lang))}</a></div>`;
}

/** The one line for a whole site. Only what differs from the defaults is written. */
export function siteLine({ lang, color, text }) {
  const own = cleanText(text, 80);
  const parts = [`src="${BUTTON_FILE}"`, lang ? `data-lang="${lang}"` : "", safeColor(color) !== DEFAULT_COLOR ? `data-color="${safeColor(color)}"` : "", own ? `data-text="${escape(own)}"` : "", "defer"];
  return `<script ${parts.filter(Boolean).join(" ")}></script>`;
}
