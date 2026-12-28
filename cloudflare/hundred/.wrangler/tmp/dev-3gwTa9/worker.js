var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// worker.js
var KINDS = ["home", "sorry", "plans", "work"];
var LANGS = ["en", "es", "fr", "de", "pt", "nb"];
var SOURCES = ["linkedin", "youtube", "tiktok", "instagram", "facebook", "hackernews", "reddit", "x", "email", "film", "zavqera", "test"];
var LETTERS = "abcdefghjkmnpqrstuvwxyz23456789";
var ROBOT = /(?<!cu)bot(?![a-z])|crawl|spider|externalhit|externalagent|headless|lighthouse|preview|scanner|monitor|^(curl|wget|python|node|go-http|java|okhttp|axios)/i;
var KEEP_DAYS = 180;
var json = /* @__PURE__ */ __name((body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" } }), "json");
var wrong = /* @__PURE__ */ __name((status, error) => json({ error }, status), "wrong");
var today = /* @__PURE__ */ __name((now = Date.now()) => new Date(now).toISOString().slice(0, 10), "today");
var oneOf = /* @__PURE__ */ __name((list, value) => list.includes(value) ? value : null, "oneOf");
var whole = /* @__PURE__ */ __name((value, low, high) => Number.isInteger(value) && value >= low && value <= high ? value : null, "whole");
var code = /* @__PURE__ */ __name((value) => typeof value === "string" && /^[a-z2-9]{10}$/.test(value) ? value : null, "code");
var once = /* @__PURE__ */ __name((value) => typeof value === "string" && /^[a-z0-9]{8,24}$/.test(value) ? value : null, "once");
var newCode = /* @__PURE__ */ __name(() => Array.from(crypto.getRandomValues(new Uint8Array(10)), (byte) => LETTERS[byte % LETTERS.length]).join(""), "newCode");
async function state(db, home) {
  const full = home.n >= home.size;
  const view = { kind: KINDS[home.kind], size: home.size, n: home.n };
  if (!full) return view;
  view.total = home.sum;
  const all = await db.prepare("SELECT homes, sum FROM totals WHERE kind = ?").bind(home.kind).first();
  if (all && all.homes >= 50) view.world = { homes: all.homes, average: Math.round(all.sum / all.homes) };
  return view;
}
__name(state, "state");
var find = /* @__PURE__ */ __name((db, id) => db.prepare("SELECT * FROM homes WHERE code = ?").bind(id).first(), "find");
var finished = /* @__PURE__ */ __name((db, home) => home.src === "test" ? null : db.prepare("INSERT INTO totals VALUES (?1, 1, ?2, ?3) ON CONFLICT (kind) DO UPDATE SET homes = homes + 1, sum = sum + ?2, over = over + ?3").bind(home.kind, home.sum, home.sum > 100 ? 1 : 0).run(), "finished");
var actions = {
  async start(db, body) {
    const kind = KINDS.indexOf(body.kind), size = whole(body.size, 2, 12), pct = whole(body.pct, 0, 100), last = once(body.once);
    if (kind < 0 || size === null || pct === null || !last) return wrong(400, "input");
    const id = newCode();
    await db.prepare("INSERT INTO homes (code, kind, size, n, sum, last, day, src, lang, via) VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, ?)").bind(id, kind, size, pct, last, today(), oneOf(SOURCES, body.src), oneOf(LANGS, body.lang), oneOf(["start", "again", "guest"], body.via) ?? "start").run();
    if (crypto.getRandomValues(new Uint8Array(1))[0] === 0) await db.prepare("DELETE FROM homes WHERE day < ?").bind(today(Date.now() - KEEP_DAYS * 864e5)).run();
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
    return json({ ...await state(db, now), late: now.last !== last });
  },
  /** Somebody will never answer: count without them. */
  async close(db, body) {
    const id = code(body.code);
    if (!id) return wrong(400, "input");
    const home = await db.prepare("UPDATE homes SET size = n, done = ?2 WHERE code = ?1 AND n >= 2 AND n < size RETURNING *").bind(id, today()).first();
    if (home) await finished(db, home);
    const now = home ?? await find(db, id);
    return now ? json(await state(db, now)) : wrong(404, "gone");
  },
  async open(db, body, request) {
    if (!ROBOT.test(request.headers.get("user-agent") ?? "bot")) {
      const page = oneOf(["/", "/work", "invite", "result", "picture", "sent", "settle"], body.page);
      if (page) await db.prepare("INSERT INTO opens VALUES (?, ?, ?, ?, 1) ON CONFLICT DO UPDATE SET views = views + 1").bind(today(), page, oneOf(SOURCES, body.src) ?? "", oneOf(LANGS, body.lang) ?? "").run();
    }
    return json({});
  }
};
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS ? env.ASSETS.fetch(request) : wrong(404, "gone");
    const name = url.pathname.slice(5);
    try {
      if (request.method === "GET" && name === "state") {
        const id = code(url.searchParams.get("code"));
        const home = id && await find(env.DB, id);
        return home ? json(await state(env.DB, home)) : wrong(404, "gone");
      }
      if (request.method !== "POST" || !Object.hasOwn(actions, name)) return wrong(404, "gone");
      if (request.headers.get("origin") !== url.origin) return wrong(403, "origin");
      const text = await request.text();
      if (text.length > 500) return wrong(413, "input");
      let body;
      try {
        body = JSON.parse(text);
      } catch {
        return wrong(400, "input");
      }
      if (!body || typeof body !== "object") return wrong(400, "input");
      return await actions[name](env.DB, body, request);
    } catch (error) {
      console.error(name, String(error));
      return wrong(503, "busy");
    }
  }
};

// ../../../hundred/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// ../../../hundred/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-lJYl7t/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = worker_default;

// ../../../hundred/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-lJYl7t/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  KINDS,
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=worker.js.map
