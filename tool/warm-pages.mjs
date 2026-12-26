#!/usr/bin/env node
// Opens the public pages of zavqera.com once after a deploy, so the ready copy
// (apps/web/lib/public-cache.mjs) exists before the first visitor. A deploy
// empties the store.
//
// Usage: node tool/warm-pages.mjs [commit]
// With a commit, waits until the live site says it runs that commit.

import { pathToFileURL } from "node:url";
import { SITE, sitemapUrls } from "./indexnow.mjs";

const AGENT = "zavqera-warm/1.0 (+https://zavqera.com)";
const LANGUAGES = ["en", "nb", "ar", "es", "fr", "de"];
/** Where links from other sites land: ready in all six languages. */
const FRONT = ["", "/pricing", "/try", "/ai", "/features", "/tools", "/checklists", "/guides", "/templates", "/deadlines", "/promises", "/promises/2027", "/resolutions", "/took-longer", "/who-quits-first", "/extension", "/shared-list", "/live-checklist", "/ask", "/microsoft-to-do-shared-list"];

/** Every page as English readers get it, pages in another language also in that one. */
export function visits(urls) {
  return urls.flatMap((url) => {
    const path = url.slice(SITE.length).replace(/\/$/, "");
    if (FRONT.includes(path)) return LANGUAGES.map((language) => [url, language]);
    const own = path.match(/^\/(nb|ar|es|fr|de)\//)?.[1];
    return own ? [[url, "en"], [url, own]] : [[url, "en"]];
  });
}

/** The title in <head>: Bing and the crawlers of the AI assistants do not look for it in <body>. */
export const titleInHead = (html) => { const title = html.indexOf("<title>"); return title > 0 && title < html.indexOf("</head>"); };

const get = (url, headers = {}) => fetch(url, { headers: { "User-Agent": AGENT, ...headers }, signal: AbortSignal.timeout(20_000) });

async function waitFor(commit) {
  for (let attempt = 0; attempt < 48; attempt += 1) {
    try {
      if ((await (await get(`${SITE}/api/status`)).json()).release === commit) return true;
    } catch {
      // Asked again below.
    }
    await new Promise((resolve) => setTimeout(resolve, 15_000));
  }
  return false;
}

async function main() {
  const commit = process.argv[2];
  if (commit && !(await waitFor(commit))) {
    // Not a failure: a commit that changes no page is not deployed, and a
    // newer one has its own run.
    console.log(`The site did not report ${commit} within 12 minutes; nothing opened.`);
    return;
  }
  // One address at a time, language after language: when its copies were made
  // side by side, some were missing from the shared store afterwards (22 Dec 2026).
  const queue = sitemapUrls(await (await get(`${SITE}/sitemap.xml`)).text()).map((url) => visits([url]));
  const total = queue.flat().length;
  let failed = 0;
  const late = [];
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let copies = queue.shift(); copies; copies = queue.shift()) {
      for (const [url, language] of copies) {
        try {
          const response = await get(url, { "Accept-Language": language });
          const html = await response.text();
          if (!response.ok) throw new Error(`answered ${response.status}`);
          if (!titleInHead(html)) late.push(url);
        } catch (error) {
          failed += 1;
          console.warn(`${url} (${language}): ${error.message}`);
        }
      }
    }
  }));
  console.log(`${total - failed} of ${total} copies ready.`);
  if (late.length) {
    console.error(`${late.length} without a title in <head>, for example ${late.slice(0, 5).join(" ")}. See htmlLimitedBots in apps/web/next.config.mjs.`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
