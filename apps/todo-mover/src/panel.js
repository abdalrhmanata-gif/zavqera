// The button in To Do and the panel it opens. Both live in a shadow root, so
// that To Do's styles and ours never touch each other.
(() => {
  const say = (key, ...values) => chrome.i18n.getMessage(key, values.map(String));
  const { listName, readList, linkFor, textFor, fileName } = globalThis.toDoReader;

  const STYLE = `
    :host { all: initial; }
    * { box-sizing: border-box; }
    .bar, .panel { position: fixed; z-index: 2147483000; inset-inline-end: 24px; bottom: 24px; font: 400 15px/1.45 "Segoe UI", system-ui, -apple-system, Roboto, sans-serif; color: #17212b; }
    [hidden] { display: none !important; }
    button { font: inherit; cursor: pointer; }
    button:focus-visible { outline: 3px solid #78c8c1; outline-offset: 2px; }
    .bar, .main { border: 0; border-radius: 8px; background: #087f78; color: #fff; font-weight: 600; }
    .bar { padding: 11px 16px; box-shadow: 0 4px 16px rgba(22, 50, 79, .28); font-size: 15px; }
    .bar:hover, .main:hover { background: #066660; }
    .panel { width: min(360px, calc(100vw - 32px)); max-height: calc(100vh - 48px); overflow: auto; padding: 18px 20px 16px; background: #fff; border: 1px solid #cfd8df; border-radius: 12px; box-shadow: 0 12px 40px rgba(22, 50, 79, .3); }
    .top { display: flex; align-items: start; justify-content: space-between; gap: 12px; }
    h2 { margin: 0; font-size: 18px; line-height: 1.3; overflow-wrap: anywhere; }
    .close { flex: none; width: 32px; height: 32px; margin: -6px -8px 0 0; border: 0; border-radius: 6px; background: none; color: #4b5963; font-size: 20px; line-height: 1; }
    .close:hover { background: #edf2f5; }
    p { margin: 6px 0 0; }
    .warn { padding: 8px 10px; border-radius: 6px; background: #fff0e6; color: #7a3a16; }
    ul { max-height: 168px; margin: 12px 0 0; padding: 0; overflow: auto; list-style: none; border-block: 1px solid #dbe2e8; }
    li { padding: 6px 2px; overflow-wrap: anywhere; }
    li + li { border-top: 1px solid #edf1f4; }
    .main { display: block; width: 100%; margin-top: 14px; padding: 12px 14px; font-size: 16px; }
    .also { display: flex; flex-wrap: wrap; gap: 4px 18px; margin-top: 10px; }
    .also button { padding: 4px 0; border: 0; background: none; color: #087f78; text-decoration: underline; text-underline-offset: 3px; }
    .small { margin-top: 10px; color: #56636e; font-size: 13px; }
    @media (prefers-color-scheme: dark) {
      .panel { background: #1f262c; border-color: #3a454e; color: #eef3f6; }
      .close { color: #c3ced6; } .close:hover { background: #2c363e; }
      .warn { background: #46301f; color: #ffd9bd; }
      ul { border-color: #3a454e; } li + li { border-color: #2c363e; }
      .also button { color: #5fd0c6; } .small { color: #a9b6c0; }
    }`;

  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    if (tag === "button") node.type = "button";
    return node;
  };

  const host = make("div");
  host.id = "zavqera-list-mover";
  host.dir = say("@@bidi_dir");
  const root = host.attachShadow({ mode: "open" });
  // A sheet and not a <style>: To Do's own page rules may refuse a <style>.
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(STYLE);
  root.adoptedStyleSheets = [sheet];
  const bar = make("button", "bar", say("button"));
  const panel = make("div", "panel");
  panel.setAttribute("role", "dialog");
  panel.hidden = true;
  root.append(bar, panel);

  // Keys pressed in the panel are not shortcuts in To Do.
  root.addEventListener("keydown", (event) => { event.stopPropagation(); if (event.key === "Escape") close(); });

  function close() {
    panel.hidden = true;
    bar.hidden = false;
    bar.focus();
  }
  function top(title) {
    const head = make("div", "top");
    const shut = make("button", "close", "×");
    shut.setAttribute("aria-label", say("close"));
    shut.addEventListener("click", close);
    const name = make("h2", "", title);
    name.dir = "auto";
    head.append(name, shut);
    panel.setAttribute("aria-label", title);
    panel.replaceChildren(head);
    return shut;
  }

  function showList(list) {
    top(list.title);
    if (!list.items.length) return void panel.append(make("p", "", say("empty")));
    panel.append(make("p", "", say("count", list.items.length)));
    if (list.missing) panel.append(make("p", "warn", say("missing", list.missing)));
    if (list.more) panel.append(make("p", "warn", say("more", list.more)));

    const names = make("ul");
    names.append(...list.items.map((item) => { const row = make("li", "", item); row.dir = "auto"; return row; }));
    const move = make("button", "main", say("move"));
    move.addEventListener("click", () => window.open(linkFor(list, say("path")), "_blank", "noopener"));

    const also = make("div", "also");
    const copy = make("button", "", say("copy"));
    copy.addEventListener("click", async () => {
      let done = true;
      try { await navigator.clipboard.writeText(textFor(list)); } catch { done = false; }
      copy.textContent = say(done ? "copied" : "notCopied");
      setTimeout(() => { copy.textContent = say("copy"); }, 2500);
    });
    const save = make("button", "", say("save"));
    save.addEventListener("click", () => {
      const link = make("a");
      link.href = URL.createObjectURL(new Blob([`${textFor(list)}\n`], { type: "text/plain;charset=utf-8" }));
      link.download = fileName(list.title);
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    });
    also.append(copy, save);
    panel.append(names, move, make("p", "small", say("next")), also, make("p", "small", say("stays")));
    move.focus();
  }

  let reading = false;
  /** The list the panel is about. */
  let about = "";
  async function open() {
    if (reading) return;
    reading = true;
    about = listName(document);
    if (!host.isConnected) document.body.append(host);
    bar.hidden = true;
    panel.hidden = false;
    top(say("button")).focus();
    const wait = make("p", "", say("reading"));
    wait.setAttribute("role", "status");
    panel.append(wait);
    try {
      const list = await readList(document, 90, (met) => { wait.textContent = `${say("reading")} ${met}`; });
      if (panel.hidden) return;
      if (list) showList(list);
      else panel.lastChild.textContent = say("noList");
    } finally {
      reading = false;
    }
  }

  bar.addEventListener("click", open);
  chrome.runtime.onMessage.addListener((message) => { if (message === "open-panel") open(); });

  // To Do shows a welcome page to a reader who is not signed in: no list, no button.
  const place = () => {
    const signedIn = Boolean(document.querySelector(".listTitle, .listItem-container"));
    if (signedIn && !host.isConnected) document.body.append(host);
    if (!signedIn && host.isConnected && panel.hidden) host.remove();
  };
  place();
  setInterval(place, 1500);

  // A panel about one list does not stay over another one.
  setInterval(() => {
    if (!panel.hidden && !reading && listName(document) !== about) { panel.hidden = true; bar.hidden = false; }
  }, 500);
})();
