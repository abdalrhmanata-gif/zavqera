import { publicCacheHeaders } from "./lib/public-cache.mjs";

// Headers every response carries.
//
// A signed-out probe of production on 2026-11-10 found HSTS and nosniff —
// both supplied by the host — and nothing else. The application set no
// header of its own, so any site could load ZAVQERA inside a frame and lay
// its own page over the buttons: a signed-in visitor clicking what looks
// like someone else's button would be pressing "Delete mission" here.
//
// What is deliberately not here is a script-restricting Content-Security-
// Policy. Next.js emits inline scripts that such a policy has to allow by
// nonce or hash, and one written without exercising every page breaks the
// application in ways a unit test will not show. frame-ancestors is the
// part of CSP that closes the hole above and cannot break rendering.
const securityHeaders = [
  // Both, because frame-ancestors supersedes X-Frame-Options where it is
  // understood and older browsers understand only the latter.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  // The full URL of a mission page is not another site's business.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The product uses none of these; saying so means an injected script
  // cannot quietly ask for them.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "X-Content-Type-Options", value: "nosniff" },
];

// Checklist Proof (public/checklist-proof) is a Trello Power-Up: Trello shows
// its pages inside a card, so these files, and only these, may be framed, and
// only by Trello. They are plain files without a session, a cookie or a button
// that does anything on zavqera.com. The rule above still sends
// X-Frame-Options, which browsers ignore where frame-ancestors is given.
const powerUpHeaders = [{ key: "Content-Security-Policy", value: "script-src 'self' https://p.trellocdn.com; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors https://trello.com https://*.trello.com" }];

// Slap the Quit may be shown by Bored Button, a site whose red button opens a
// random page inside its own frame. Only this page: it has no form, no account
// button that acts, and nothing on it changes anything on zavqera.com. A
// browser sends no session cookie into another site's frame.
const gameHeaders = [{ key: "Content-Security-Policy", value: "frame-ancestors 'self' https://boredbutton.com https://www.boredbutton.com" }];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The title, the description and the canonical address belong in <head>, for
  // everybody. By default Next.js sends them later, inside <body>, and moves
  // them with JavaScript, except to the crawlers it knows by name. Our pages
  // are kept at the edge, so one copy is sent to all: on 26 December 2026 Bing
  // reported "Title tag missing" for the home page. The crawlers of the AI
  // assistants run no JavaScript and are not on Next.js's list at all.
  htmlLimitedBots: /.*/,
  // Next.js loads every page of the site when a server starts. On a server
  // that stays up that is a saving; on a function that wakes for one request
  // the visitor waits for all 140 entries. Measured on 24 December 2026, start
  // to first /mcp answer on one core: 1.7-2.1 s with it, 0.6 s without.
  experimental: { preloadEntriesOnStart: false },
  // The commit this build was made from (Netlify sets COMMIT_REF). /api/status
  // shows it, so tool/warm-pages.mjs knows when a deploy is live.
  env: { ZAVQERA_RELEASE: process.env.COMMIT_REF ?? "" },
  // The PDF of a checklist is drawn with the fonts in public/fonts; the
  // server function that makes it needs them on its own disk.
  outputFileTracingIncludes: {
    "/app/missions/[id]/pdf": ["./public/fonts/*.ttf"],
    "/quit/card/[date]": ["./lib/card-fonts/gloock-latin-400-normal.woff"],
  },
  // Browsers ask for /favicon.ico whatever the page declares. It was a 404
  // that woke a server function each time; the real icon is app/icon.svg.
  async redirects() {
    return [
      { source: "/favicon.ico", destination: "/icon.svg", permanent: true },
      // The addresses in our short films: short enough to type from a phone.
      { source: "/clean", destination: "/ready-lists/house-cleaning-schedule?utm_source=film-clean", permanent: false },
      { source: "/pack", destination: "/ready-lists?utm_source=film-pack#travel-packing-list", permanent: false },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/checklist-proof/:path*", headers: powerUpHeaders },
      { source: "/slap-the-quit", headers: gameHeaders },
      ...publicCacheHeaders(process.env.NEXT_PUBLIC_SUPABASE_URL),
    ];
  },
};

export default nextConfig;
