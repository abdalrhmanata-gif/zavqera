// The 100% Test, 100.zavqera.com. The pages are static files; this answers /api/ only.
export const KINDS = ["home", "sorry", "plans", "work"];
const LANGS = ["en", "es", "fr", "de", "pt", "nb"];
const SOURCES = ["linkedin", "youtube", "tiktok", "instagram", "facebook", "hackernews", "reddit", "x", "email", "film", "zavqera", "test"];
const LETTERS = "abcdefghjkmnpqrstuvwxyz23456789";
const ROBOT = /(?<!cu)bot(?![a-z])|crawl|spider|externalhit|externalagent|headless|lighthouse|preview|scanner|monitor|^(curl|wget|python|node|go-http|java|okhttp|axios)/i;
const KEEP_DAYS = 180;

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" } });
const wrong = (status, error) => json({ error }, status);
const today = (now = Date.now()) => new Date(now).toISOString().slice(0, 10);
const oneOf = (list, value) => (list.includes(value) ? value : null);
const whole = (value, low, high) => (Number.isInteger(value) && value >= low && value <= high ? value : null);
const code = (value) => (typeof value === "string" && /^[a-z2-9]{10}$/.test(value) ? value : null);
const once = (value) => (typeof value === "string" && /^[a-z0-9]{8,24}$/.test(value) ? value : null);
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), (byte) => LETTERS[byte % LETTERS.length]).join("");

/** What anybody with the link may know. The total only when everybody has answered. */
async function state(db, home) {
  const full = home.n >= home.size;
  const view = { kind: KINDS[home.kind], size: home.size, n: home.n };
  if (!full) return view;
  view.total = home.sum;
  const all = await db.prepare("SELECT homes, sum FROM totals WHERE kind = ?").bind(home.kind).first();
  if (all && all.homes >= 50) view.world = { homes: all.homes, average: Math.round(all.sum / all.homes) };
  return view;
}
const find = (db, id) => db.prepare("SELECT * FROM homes WHERE code = ?").bind(id).first();
const finished = (db, home) => (home.src === "test" ? null : db.prepare("INSERT INTO totals VALUES (?1, 1, ?2, ?3) ON CONFLICT (kind) DO UPDATE SET homes = homes + 1, sum = sum + ?2, over = over + ?3").bind(home.kind, home.sum, home.sum > 100 ? 1 : 0).run());

const actions = {
  async start(db, body) {
    const kind = KINDS.indexOf(body.kind), size = whole(body.size, 2, 12), pct = whole(body.pct, 0, 100), last = once(body.once);
    if (kind < 0 || size === null || pct === null || !last) return wrong(400, "input");
    const id = newCode();
    await db.prepare("INSERT INTO homes (code, kind, size, n, sum, last, day, src, lang, via) VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, ?)")
      .bind(id, kind, size, pct, last, today(), oneOf(SOURCES, body.src), oneOf(LANGS, body.lang), oneOf(["start", "again", "guest"], body.via) ?? "start").run();
    // The account has no timer, so about one start in 256 clears what is too old.
    if (crypto.getRandomValues(new Uint8Array(1))[0] === 0) await db.prepare("DELETE FROM homes WHERE day < ?").bind(today(Date.now() - KEEP_DAYS * 86400000)).run();
    return json({ code: id, kind: body.kind, size, n: 1 });
  },
  async answer(db, body) {
    const id = code(body.code), pct = whole(body.pct, 0, 100), last = once(body.once);
    if (!id || pct === null || !last) return wrong(400, "input");
    const home = await db.prepare("UPDATE homes SET n = n + 1, sum = sum + ?2, last = ?3, done = CASE WHEN n + 1 >= size THEN ?4 ELSE done END WHERE code = ?1 AND n < size AND last <> ?3 RETURNING *").bind(id, pct, last, today()).first();
    if (home) {
      if (home.n >= home.size) await finished(db, home);
      return json(await state(db, home));
    }
    const now = await find(db, id);
    if (!now) return wrong(404, "gone");
    // The same answer sent twice is fine. Anybody else is too late.
    return json({ ...(await state(db, now)), late: now.last !== last });
  },
  /** Somebody will never answer: count without them. */
  async close(db, body) {
    const id = code(body.code);
    if (!id) return wrong(400, "input");
    const home = await db.prepare("UPDATE homes SET size = n, done = ?2 WHERE code = ?1 AND n >= 2 AND n < size RETURNING *").bind(id, today()).first();
    if (home) await finished(db, home);
    const now = home ?? (await find(db, id));
    return now ? json(await state(db, now)) : wrong(404, "gone");
  },
  async open(db, body, request) {
    if (!ROBOT.test(request.headers.get("user-agent") ?? "bot")) {
      const page = oneOf(["/", "/work", "invite", "result", "picture", "sent", "settle"], body.page);
      if (page) await db.prepare("INSERT INTO opens VALUES (?, ?, ?, ?, 1) ON CONFLICT DO UPDATE SET views = views + 1").bind(today(), page, oneOf(SOURCES, body.src) ?? "", oneOf(LANGS, body.lang) ?? "").run();
    }
    return json({});
  },
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS ? env.ASSETS.fetch(request) : wrong(404, "gone");
    const name = url.pathname.slice(5);
    try {
      if (request.method === "GET" && name === "state") {
        const id = code(url.searchParams.get("code"));
        const home = id && (await find(env.DB, id));
        return home ? json(await state(env.DB, home)) : wrong(404, "gone");
      }
      if (request.method !== "POST" || !Object.hasOwn(actions, name)) return wrong(404, "gone");
      // Only our own page. A browser always names the page a POST comes from.
      if (request.headers.get("origin") !== url.origin) return wrong(403, "origin");
      const text = await request.text();
      if (text.length > 500) return wrong(413, "input");
      let body;
      try { body = JSON.parse(text); } catch { return wrong(400, "input"); }
      if (!body || typeof body !== "object") return wrong(400, "input");
      return await actions[name](env.DB, body, request);
    } catch (error) {
      console.error(name, String(error));
      return wrong(503, "busy");
    }
  },
};
