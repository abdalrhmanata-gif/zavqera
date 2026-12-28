// Writes the eight small pages in public/ from the words. Run after a change to words.js.
import { writeFileSync } from "node:fs";
import { WORDS, LANGS, LANG_NAMES, PATHS } from "./public/words.js";
const SITE = "https://100.zavqera.com";
const safe = (text) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const LOCALE = { en: "en_US", es: "es_ES", fr: "fr_FR", de: "de_DE", pt: "pt_BR", nb: "nb_NO" };
function page(lang, kind, path) {
  const w = WORDS[lang], work = kind === "work";
  const title = work ? "The 100% Test for teams: how much of the project is your work?" : w.pageTitle;
  const text = work ? "Everyone on the team answers alone. Only the total comes out. It is rarely 100." : w.pageText;
  const card = work ? "work" : lang;
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${safe(title)}</title>
<meta name="description" content="${safe(text)}">
<link rel="canonical" href="${SITE}${path}">
${work ? "" : [...LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE}${PATHS[l]}">`), `<link rel="alternate" hreflang="x-default" href="${SITE}/">`].join("\n")}
<meta property="og:type" content="website">
<meta property="og:site_name" content="The 100% Test">
<meta property="og:locale" content="${LOCALE[lang]}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:title" content="${safe(w[kind].q)}">
<meta property="og:description" content="${safe(text)}">
<meta property="og:image" content="${SITE}/og-${card}.png?v=2">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#a9d6f0">
<link rel="icon" href="/icon.png">
<link rel="apple-touch-icon" href="/icon.png">
<link rel="preload" href="/bagel.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
<script type="module" src="/app.js"></script>
</head>
<body data-kind="${kind}">
<main>
<p id="badge" hidden></p>
<h1 id="title">${safe(w[kind].q)}</h1>
<p id="sub">${safe(w[kind].sub)}</p>
<div id="stage"><canvas id="house" class="drag" aria-hidden="true"></canvas><p id="bubble">${safe(w.drag)}</p></div>
<section id="ask">
<input id="slider" type="range" min="0" max="100" value="0" aria-labelledby="title">
<div class="people" id="people"><span id="peopleText">${safe(w.people)}</span><span class="step"><button id="less" type="button">−</button><output id="size">2</output><button id="more" type="button">+</button></span></div>
<button class="main" id="seal" type="button" disabled>${safe(w.seal)}</button>
<p class="small" id="two">${safe(w.two)}</p>
</section>
<section id="wait" hidden>
<button class="main" id="send" type="button"></button>
<button class="plain" id="copy" type="button"></button>
<div id="who" aria-hidden="true"></div>
<p class="count" id="waiting" role="status"></p>
<p class="small" id="waitText"></p>
<button class="plain" id="without" type="button" hidden></button>
<button class="quiet" id="restart" type="button"></button>
</section>
<section id="result" hidden>
<button class="main" id="picture" type="button"></button>
<button class="plain" id="tell" type="button"></button>
<p id="memory"></p>
<p class="small" id="world" hidden></p>
<a class="plain" id="settle"></a>
<h2 id="other"></h2>
<div id="next"></div>
<button class="quiet" id="again" type="button"></button>
</section>
<section id="end" hidden><button class="main" id="fresh" type="button"></button></section>
<a class="site" id="site" href="https://zavqera.com/" hidden><b>ZAVQERA</b><span id="siteText"></span></a>
<p id="note" role="alert"></p>
<noscript><p>This page needs JavaScript.</p></noscript>
</main>
<footer><div>
<p><span id="study">${safe(w.study)}</span> <a id="studyLink" href="https://web.mit.edu/curhan/www/docs/Articles/15341_Readings/Negotiation_and_Conflict_Management/Ross_Sicoly_1979_Egocentric_biases.pdf" rel="noopener">${safe(w.studyLink)}</a></p>
<p><a id="mode" href="${work ? "/" : "/work"}">${safe(work ? w.home_link : w.work_link)}</a></p>
<p class="low" id="kept">${safe(w.kept)}</p>
<select id="lang" aria-label="Language">${LANGS.map((l) => `<option value="${l}"${l === lang ? " selected" : ""}>${LANG_NAMES[l]}</option>`).join("")}</select>
<p class="low"><a id="by" href="https://zavqera.com/">${safe(w.by)}</a></p>
</div></footer>
</body>
</html>
`;
}
for (const lang of LANGS) writeFileSync(new URL(`public/${lang === "en" ? "index" : PATHS[lang].slice(1)}.html`, import.meta.url), page(lang, "home", PATHS[lang]));
writeFileSync(new URL("public/work.html", import.meta.url), page("en", "work", "/work"));
writeFileSync(new URL("public/404.html", import.meta.url), page("en", "home", "/").replace("<title>", "<meta name=\"robots\" content=\"noindex\">\n<title>"));
writeFileSync(new URL("public/robots.txt", import.meta.url), `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync(new URL("public/sitemap.xml", import.meta.url), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...LANGS.map((l) => PATHS[l]), "/work"].map((p) => `<url><loc>${SITE}${p}</loc></url>`).join("\n")}\n</urlset>\n`);
