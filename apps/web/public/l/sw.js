// Keeps shared lists usable without a connection. It serves /l/ and nothing
// else: the page of a list from the network first, and from the device when
// the network does not answer; the code of the page, which never changes under
// its name, from the device first. A kept page holds the list as it was when the
// page was loaded; the page itself keeps the newest copy and what still has to
// be sent. "Remove from this browser" deletes both (shared-list-client.ts).

const STORE = "zavqera-lists-1";
const WAIT = 4000;
const MOST = 160;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith("zavqera-lists-") && name !== STORE) await caches.delete(name);
  await self.clients.claim();
})()));

const isFile = (url) => url.origin === self.location.origin && url.pathname.startsWith("/_next/static/");
const isList = (url) => url.origin === self.location.origin && /^\/l\/[a-z2-9]{12}$/.test(url.pathname);

async function keep(request, response) {
  if (!response.ok || response.redirected) return;
  const store = await caches.open(STORE);
  await store.put(request, response);
  const kept = await store.keys();
  for (const old of kept.slice(0, Math.max(0, kept.length - MOST))) await store.delete(old);
}

self.addEventListener("message", (event) => {
  const wanted = Array.isArray(event.data?.keep) ? event.data.keep.slice(0, 80) : [];
  event.waitUntil(Promise.all(wanted.map(async (address) => {
    const url = new URL(address, self.location.origin);
    if (!isFile(url) && !isList(url)) return;
    if (isFile(url) && await caches.match(url.href, { ignoreVary: true })) return;
    try { await keep(url.href, await fetch(url.href, { credentials: "same-origin" })); } catch { /* next time */ }
  })));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (isFile(url)) {
    event.respondWith(caches.match(request.url, { ignoreVary: true }).then((kept) => kept ?? fetch(request).then((response) => {
      event.waitUntil(keep(request.url, response.clone()));
      return response;
    })));
  } else if (request.mode === "navigate" && isList(url)) {
    const address = url.origin + url.pathname;
    event.respondWith((async () => {
      const asked = fetch(request).then((response) => { event.waitUntil(keep(address, response.clone())); return response; });
      const kept = await caches.match(address, { ignoreVary: true });
      if (!kept) return asked;
      const late = new Promise((done) => { setTimeout(() => done(kept), WAIT); });
      return Promise.race([asked, late]).catch(() => kept);
    })());
  }
});
