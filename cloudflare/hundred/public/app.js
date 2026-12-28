import { WORDS, LANGS, PATHS, fill } from "./words.js";
import { drawHouse, levels } from "./house.js";

const $ = (id) => document.getElementById(id);
const SITE = "100.zavqera.com";
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const query = new URLSearchParams(location.search);
// "zavqera test" in the link keeps our own tries out of every count.
const memory = {
  get(key) { try { return JSON.parse(localStorage.getItem(`h100-${key}`)); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(`h100-${key}`, JSON.stringify(value)); } catch { /* private window: it works without */ } },
};
const src = (query.get("utm_source") || query.get("s") || memory.get("src") || "").toLowerCase();
if (src) memory.set("src", src);

let lang = document.documentElement.lang;
// A shared link always opens the plain address. There, the browser's own language decides.
if (location.pathname === "/" && !query.get("lang")) lang = (navigator.languages || []).map((l) => l.toLowerCase().slice(0, 2)).map((l) => (l === "no" || l === "nn" ? "nb" : l)).find((l) => LANGS.includes(l)) || "en";
let w = WORDS[lang];

let kind = document.body.dataset.kind, size = 2, pct = null, code = null, home = null, via = "start", timer = 0, asked = 0;
const view = { level: 0, spill: 0, toLevel: 0.5, toSpill: 0, number: null };

const once = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => (b % 36).toString(36)).join("");
async function api(name, body) {
  const answer = await fetch(body ? `/api/${name}` : `/api/state?code=${name}`, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : {});
  if (answer.status === 404) return null;
  if (!answer.ok) throw new Error(answer.status);
  return answer.json();
}
const count = (page) => { fetch("/api/open", { method: "POST", keepalive: true, headers: { "content-type": "application/json" }, body: JSON.stringify({ page, src, lang }) }).catch(() => {}); };
const link = () => `https://${SITE}/${src === "test" ? "?s=test" : ""}#${code}`;

// ---- the drawing
const canvas = $("house"), pen = canvas.getContext("2d");
function fit() { const width = canvas.clientWidth, ratio = Math.min(devicePixelRatio || 1, 3); canvas.width = width * ratio; canvas.height = width * 0.95 * ratio; }
let moving = false, before = 0;
function frame(t) {
  const share = 1 - Math.exp(-Math.min(100, t - before) / 170), near = (from, to) => (calm ? to : from + (to - from) * share); before = t;
  view.level = near(view.level, view.toLevel);
  // The foam comes out only once the house is full.
  view.spill = view.toSpill && view.level < 0.97 ? 0 : near(view.spill, view.toSpill);
  pen.setTransform(canvas.width / 440, 0, 0, canvas.width / 440, 0, 0);
  pen.clearRect(0, 0, 440, 440);
  pen.translate(20, 22);
  drawHouse(pen, { level: view.level, spill: view.spill, t, calm, number: view.number });
  moving = !calm || Math.abs(view.level - view.toLevel) > 0.001;
  if (moving && !document.hidden) requestAnimationFrame(frame);
}
const wake = () => { if (!moving || calm) { moving = true; requestAnimationFrame(frame); } };
addEventListener("resize", () => { fit(); wake(); });
document.addEventListener("visibilitychange", () => { if (!document.hidden) { moving = false; wake(); if (code && home && home.total === undefined && !$("wait").hidden) look(); } });

function setPct(value) {
  pct = Math.max(0, Math.min(100, Math.round(value)));
  $("seal").disabled = false; $("seal").textContent = $("seal").dataset.text;
  $("slider").value = pct; $("slider").setAttribute("aria-valuetext", `${pct}%`);
  Object.assign(view, { toLevel: pct / 100, toSpill: 0, number: pct }); wake();
}
$("slider").addEventListener("input", (event) => setPct(Number(event.target.value)));
let dragging = false;
const drag = (event) => { const box = canvas.getBoundingClientRect(), y = ((event.clientY - box.top) / box.width) * 440 - 22; setPct(((384 - y) / 322) * 100); };
canvas.addEventListener("pointerdown", (event) => { if ($("ask").hidden) return; dragging = true; canvas.setPointerCapture(event.pointerId); drag(event); });
canvas.addEventListener("pointermove", (event) => { if (dragging) drag(event); });
for (const end of ["pointerup", "pointercancel"]) canvas.addEventListener(end, () => { dragging = false; });

// ---- what is on the page
const show = (part) => { for (const id of ["ask", "wait", "result", "end"]) $(id).hidden = id !== part; $("site").hidden = part !== "wait" && part !== "result"; $("note").textContent = ""; canvas.classList.toggle("drag", part === "ask"); };
const say = (text) => { $("note").textContent = text; };
function setSize(value) {
  size = Math.max(2, Math.min(12, value)); $("size").textContent = size;
  $("less").disabled = size <= 2; $("more").disabled = size >= 12; $("two").hidden = size > 2;
}
$("less").onclick = () => setSize(size - 1); $("more").onclick = () => setSize(size + 1);

function ask() {
  const q = w[kind], guest = Boolean(code);
  document.title = q.q; $("title").textContent = q.q; $("sub").textContent = guest ? w.yourTurn : q.sub;
  $("people").hidden = guest; $("two").hidden = (guest ? home.size : size) > 2;
  // No number to start with: a ready 50 would answer for people.
  $("seal").dataset.text = guest && home.n === home.size - 1 ? w.sealLast : w.seal; $("seal").textContent = w.drag; $("seal").disabled = true;
  show("ask"); pct = null; $("slider").value = 0; $("slider").setAttribute("aria-valuetext", w.drag); Object.assign(view, { toLevel: 0.14, toSpill: 0, number: "?" }); wake();
}
function wait() {
  $("title").textContent = w.sealed; $("sub").textContent = w.sealedText;
  $("send").textContent = w.send; $("copy").textContent = w.copy; $("without").textContent = w.without; $("restart").textContent = w.start; $("waitText").textContent = w.waitText;
  $("waiting").textContent = fill(w.waiting, { n: home.n, s: home.size }); $("without").hidden = home.n < 2;
  show("wait"); Object.assign(view, { toLevel: 0, toSpill: 0, number: null }); wake();
}
function result(fresh) {
  const q = w[home.kind], t = home.total, values = { t, o: t - 100, g: 100 - t };
  kind = home.kind;
  $("title").textContent = fill(q.total, values); document.title = `${t}%`;
  $("sub").textContent = t === 100 ? w.exact : fill(t > 100 ? q.over : q.under, values);
  $("memory").textContent = t > 100 ? w.memory : ""; $("memory").hidden = t <= 100;
  $("world").hidden = !home.world || kind === "work"; if (home.world) $("world").textContent = fill(w.world, { n: home.world.homes, a: home.world.average });
  $("picture").textContent = w.picture; $("tell").textContent = w.tell; $("other").textContent = w.other; $("again").textContent = w.again;
  $("settle").textContent = kind === "work" ? w.settleWorkText : w.settle; $("settle").href = kind === "work" ? w.settleWork : w.settleUrl;
  const next = kind === "work" ? [] : ["home", "sorry", "plans"].filter((k) => k !== kind);
  $("other").hidden = !next.length;
  $("next").replaceChildren(...next.map((k) => { const b = document.createElement("button"); b.className = "plain"; b.textContent = WORDS[lang][k].q; b.onclick = () => begin(k, home.size, "again"); return b; }));
  show("result"); const to = levels(t);
  if (fresh) Object.assign(view, { level: 0, spill: 0 });
  Object.assign(view, { toLevel: to.level, toSpill: to.spill, number: t }); wake();
  if (fresh) count("result");
}
function begin(k, people, how) {
  clearTimeout(timer); code = null; home = null; kind = k; via = how; history.replaceState(null, "", location.pathname + location.search);
  setSize(people); ask(); scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
}
function end(text) { $("title").textContent = text; $("sub").textContent = ""; $("fresh").textContent = w.start; show("end"); Object.assign(view, { toLevel: 0, toSpill: 0, number: null }); wake(); }

// ---- answering and waiting
let sending = null;
$("seal").onclick = async () => {
  $("seal").disabled = true; say("");
  sending = sending && sending.pct === pct && sending.code === code ? sending : { pct, code, once: once() };
  try {
    const guest = Boolean(code);
    const got = guest ? await api("answer", { code, pct, once: sending.once }) : await api("start", { kind, size, pct, once: sending.once, src, lang, via });
    sending = null;
    if (!got) return end(w.gone);
    if (!guest) { code = got.code; history.replaceState(null, "", `${location.pathname}${location.search}#${code}`); }
    home = got; memory.set(code, 1);
    if (home.total !== undefined) { result(true); if (home.late) say(w.late); } else { wait(); listen(true); }
    scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
  } catch { $("seal").disabled = false; say(w.busy); }
};
async function look() {
  try {
    const got = await api(code);
    if (!got) return end(w.gone);
    const before = home; home = got;
    if (home.total !== undefined) { clearTimeout(timer); result(true); } else if (!before || before.n !== home.n || before.size !== home.size) wait();
  } catch { /* the next look may work */ }
}
/** Looks again while the page is in view: often at first, seldom later, and not for ever. */
function listen(first) {
  clearTimeout(timer); if (first) asked = 0;
  if (asked > 90) return;
  timer = setTimeout(async () => { if ($("wait").hidden) return; if (!document.hidden) { asked += 1; await look(); } listen(false); }, asked < 20 ? 6000 : asked < 40 ? 15000 : 45000);
}
$("without").onclick = async () => { try { const got = await api("close", { code }); if (got) { home = got; clearTimeout(timer); result(true); } } catch { say(w.busy); } };

// ---- sending
async function copy(text, button) {
  try { await navigator.clipboard.writeText(text); } catch { const box = document.createElement("textarea"); box.value = text; document.body.append(box); box.select(); document.execCommand("copy"); box.remove(); }
  const old = button.textContent; button.textContent = w.copied; setTimeout(() => { button.textContent = old; }, 1800);
}
async function give(text, button, page) {
  count(page);
  if (navigator.share) { try { await navigator.share({ text }); return; } catch (error) { if (error.name === "AbortError") return; } }
  await copy(text, button);
}
$("send").onclick = () => give(`${w[home.kind].invite} ${link()}`, $("send"), "sent");
$("copy").onclick = () => { count("sent"); copy(link(), $("copy")); };
$("tell").onclick = () => give(`${fill(w[home.kind].total, { t: home.total })} ${link()}`, $("tell"), "sent");
$("again").onclick = () => begin(kind, 2, via === "start" ? "again" : "guest");
$("restart").onclick = () => begin(kind, kind === "work" ? 4 : 2, "again");
$("fresh").onclick = () => begin("home", 2, "guest");
$("settle").onclick = () => count("settle");

/** The picture people post: the house, the number, one sentence and the address. */
async function picture() {
  await document.fonts.load("400 60px Bagel"); await document.fonts.load("600 40px Figtree");
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1350; const p = c.getContext("2d");
  p.fillStyle = "#a9d6f0"; p.fillRect(0, 0, 1080, 1350); p.strokeStyle = "#bfe1f4"; p.lineWidth = 4; p.beginPath();
  for (let x = 54; x < 1080; x += 108) { p.moveTo(x, 0); p.lineTo(x, 1350); } for (let y = 54; y < 1350; y += 108) { p.moveTo(0, y); p.lineTo(1080, y); } p.stroke();
  p.fillStyle = "#12356b"; p.textAlign = "center"; p.textBaseline = "alphabetic";
  const text = fill(w[home.kind].share, { t: home.total }); let px = 74, lines;
  do { p.font = `400 ${px}px Bagel, sans-serif`; lines = [""]; for (const word of text.split(" ")) { const now = lines.at(-1), next = now ? `${now} ${word}` : word; if (p.measureText(next).width > 960 && now) lines.push(word); else lines[lines.length - 1] = next; } px -= 3; } while (lines.length > 3 && px > 40);
  lines.forEach((line, i) => p.fillText(line, 540, 130 + i * (px + 12)));
  p.save(); p.translate(40, 318); p.scale(2.5, 2.3); drawHouse(p, { ...levels(home.total), calm: true, number: home.total }); p.restore();
  p.fillStyle = "#12356b"; p.fillRect(0, 1206, 1080, 144); p.fillStyle = "#ffc42e"; p.font = "400 70px Bagel, sans-serif"; p.fillText(SITE, 540, 1302);
  return new Promise((done) => c.toBlob(done, "image/png"));
}
$("picture").onclick = async () => {
  count("picture");
  const file = new File([await picture()], `${home.total}-percent.png`, { type: "image/png" }), text = `${fill(w[home.kind].share, { t: home.total })} https://${SITE}`;
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], text }); return; } catch (error) { if (error.name === "AbortError") return; } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};

// ---- the start
function words() {
  document.documentElement.lang = lang;
  $("peopleText").textContent = w.people; $("two").textContent = w.two; $("less").ariaLabel = `${w.people} −`; $("more").ariaLabel = `${w.people} +`;
  $("study").textContent = w.study; $("studyLink").textContent = w.studyLink; $("kept").textContent = w.kept; $("by").textContent = w.by; $("siteText").textContent = w.site; $("site").href = $("by").href = w.siteUrl;
  $("mode").textContent = kind === "work" ? w.home_link : w.work_link; $("lang").value = lang;
}
$("mode").onclick = (event) => { event.preventDefault(); begin(kind === "work" ? "home" : "work", kind === "work" ? 2 : 4, "start"); words(); };
$("lang").onchange = (event) => { lang = event.target.value; w = WORDS[lang]; words(); if (!$("ask").hidden) { const keep = pct; ask(); if (keep !== null) setPct(keep); } else if (!$("wait").hidden) wait(); else if (home?.total !== undefined) result(false); };

async function open() {
  words(); setSize(kind === "work" ? 4 : 2); fit(); wake(); clearTimeout(timer);
  const given = /^#([a-z2-9]{10})$/.exec(location.hash)?.[1];
  if (!given) { code = null; home = null; ask(); return count(kind === "work" ? "/work" : "/"); }
  code = given;
  try { home = await api(code); } catch { say(w.busy); return; }
  if (!home) { code = null; return end(w.gone); }
  kind = home.kind; words();
  if (home.total !== undefined) result(true);
  else if (memory.get(code)) { wait(); listen(true); }
  else { via = "guest"; ask(); count("invite"); }
}
addEventListener("hashchange", open);
open();
if (src === "test") window.h100picture = picture; // our own test looks at the picture
