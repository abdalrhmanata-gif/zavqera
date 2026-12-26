import { SITE_URL, cleanText, SHARED_LIMITS } from "./shared-list.mjs";

// /recipe-button: a shopping list button for recipe sites that are not on
// WordPress. The one-line version is public/recipe-button.js, which has to
// stand alone and holds the same words; test/recipe-button.test.mjs compares.

export const RECIPE_BUTTON_PATH = "/recipe-button";
export const RECIPE_BUTTON_SOURCE = "recipe-button";
export const DEFAULT_COLOR = "#0a7a72";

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
  const parts = [`src="${SITE_URL}/recipe-button.js"`, lang ? `data-lang="${lang}"` : "", safeColor(color) !== DEFAULT_COLOR ? `data-color="${safeColor(color)}"` : "", own ? `data-text="${escape(own)}"` : "", "defer"];
  return `<script ${parts.filter(Boolean).join(" ")}></script>`;
}

export const RECIPE_BUTTON = Object.freeze({
  metaTitle: "Free shopping list button for recipe sites and blogs",
  metaDescription: "Put a button under your recipes that opens a shared shopping list with the ingredients filled in. One line for the whole site, or one button. No account.",
  eyebrow: "For recipe sites and food blogs",
  title: "A shopping list button for your recipes",
  fromList: "Have a recipe site? Put this list under your recipes",
  lead: "Your reader presses it and the ingredients stand in a shopping list. One link sends that list to whoever is at the shop. Free, with no account for you or for them.",

  lookTitle: "1. Choose how it looks",
  lang: "Language of your recipes",
  color: "Color",
  text: "Your own words (optional)",
  preview: "Try it",
  previewHint: "This is the real button, with a taco recipe behind it.",
  exampleTitle: "Tuesday tacos",
  exampleItems: "500 g minced beef\n8 small tortillas\n1 lettuce\nFor the salsa:\n4 tomatoes\n1 red onion\n1 lime",

  siteTitle: "2. Put it on every recipe with one line",
  siteText: "Paste this once in the footer of your site. It finds the ingredients on each recipe page and puts the button under them. When a reader chooses other servings, the list follows.",
  siteLabel: "The line for your whole site",
  copyLine: "Copy the line",

  oneTitle: "Or make one button for one recipe",
  oneText: "For places that take no scripts, such as a free Wix site or a newsletter.",
  recipeName: "Name of the recipe",
  ingredients: "Ingredients, one on each line",
  ingredientsHint: "A line that ends with a colon becomes a heading in the list.",
  htmlLabel: "Button as HTML",
  linkLabel: "Only the link, for a button you make yourself",
  copyHtml: "Copy the button",
  copyLink: "Copy the link",
  copied: "Copied",
  copyFailed: "Copying did not work here. Select the text and copy it yourself.",

  whereTitle: "Where to paste it",
  whereColumns: ["Your site", "The one line", "One button"],
  where: [
    ["Blogger", "Layout, Add a Gadget, HTML/JavaScript", "In the post, switch to HTML view and paste the button"],
    ["Squarespace", "Settings, Developer Tools, Code Injection, Footer. On the Core, Plus and Advanced plans", "Add a button and give it the link"],
    ["Wix", "Settings, Custom Code, all pages, Body - end. The site needs its own domain", "Add a button and give it the link"],
    ["Ghost", "Settings, Code injection, Site footer", "Add an HTML card and paste the button"],
    ["Substack", "Not possible", "Buttons, Custom, and give it the link"],
    ["WordPress", "Our plugin is in review at WordPress.org. Until then, use a plugin that adds code to the footer", "Add a Custom HTML block and paste the button"],
    ["Your own HTML", "Before the closing body tag", "Anywhere on the page"],
  ],
  whereNote: "Checked on 26 December 2026. Menus change. If your newsletter tool rewrites links, send yourself a test first.",

  questionsTitle: "Questions",
  questions: [
    ["Which recipes does the one line understand?", "Recipes that are described for Google (schema.org Recipe), as most recipe plugins do, and posts where the word \"Ingredients\" stands above a list or above plain lines. The word can be in 14 languages."],
    ["The button is missing, or in the wrong place. What now?", "Put <div class=\"zavqera-list-place\"></div> where you want it, and it goes there. If it still finds no ingredients, make a button for that recipe above. And send us the address of the page at hello@zavqera.com, so that we can teach it."],
    ["Does it slow down my site?", "It is one file of about 9 KB, loaded after your page. It loads nothing else."],
    ["What do you learn about my readers?", "The file sets no cookie, stores nothing and reports nothing. The reader's browser fetches it from zavqera.com, so our hosting provider sees that request, as with any file on the web. The ingredients reach us only if the reader makes the list."],
    ["Can I keep the file on my own site?", "Yes. Save zavqera.com/recipe-button.js, put it on your site and change the address in the line. Then you also update it yourself."],
    ["Does the link affect my search ranking?", "It has rel=\"nofollow\", so it passes nothing on."],
    ["What does it cost?", "Nothing. ZAVQERA earns from paid plans for teams."],
    ["How do I remove it?", "Delete the line, and the buttons are gone. Lists your readers made stay theirs."],
  ],
  privacyLink: "Privacy notice for the button",
  trademark: "Blogger, Squarespace, Wix, Ghost, Substack and WordPress belong to their owners. We are not connected to them.",
});
