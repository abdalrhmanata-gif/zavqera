// Reads the list that is open in Microsoft To Do on the web: its name and the
// names of its open items. It reads the page only when it is asked to, and
// changes nothing in it.
//
// To Do draws the top of a long list and adds rows as it is scrolled, so the
// reader scrolls down until no more rows come, and then puts the list back
// where it was. The number beside the list in To Do's own menu tells whether
// everything was read.
globalThis.toDoReader = (() => {
  const LIMITS = { title: 90, text: 255, items: 300 };
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const clean = (value) => String(value ?? "").replace(/[\u0000-\u001f\u007f-\u009f\s]+/g, " ").trim();
  const cut = (value, max) => { const letters = [...clean(value)]; return letters.length <= max ? letters.join("") : `${letters.slice(0, max - 1).join("").trimEnd()}…`; };

  const isTicked = (row) => row.querySelector('[role="checkbox"][aria-checked]')?.getAttribute("aria-checked") === "true" || row.classList.contains("completed");
  const itemName = (row) => cut(row.querySelector(".taskItem-title")?.textContent, LIMITS.text);
  const rowsIn = (page) => [...page.querySelectorAll(".taskItem")];

  /** The name over the list, or beside it in the menu. */
  function listName(page) {
    const over = page.querySelector(".listTitle")?.textContent;
    const beside = page.querySelector(".listItem-container.active .listItem-title")?.textContent;
    return cut(clean(over) || beside, LIMITS.title);
  }
  /** How many open items To Do itself counts, or null when it shows no number. */
  function countShown(page) {
    const digits = page.querySelector(".listItem-container.active .listItem-count")?.textContent.replace(/\D/g, "");
    return digits ? Number(digits) : null;
  }

  async function scrollToEnd(page, pause) {
    const box = page.querySelector(".chunkedScrollContainer");
    if (!box) return () => {};
    const before = box.scrollTop;
    let same = 0;
    for (let turn = 0, count = rowsIn(page).length; turn < 80 && same < 3; turn += 1) {
      box.scrollTop = box.scrollHeight;
      await wait(pause);
      const now = rowsIn(page).length;
      same = now === count ? same + 1 : 0;
      count = now;
    }
    return () => { box.scrollTop = before; };
  }

  /** { title, items, more, missing } or null when no list is open. */
  async function readList(page = document, pause = 200) {
    const title = listName(page);
    if (!title) return null;
    const putBack = await scrollToEnd(page, pause);
    const names = rowsIn(page).filter((row) => !isTicked(row)).map(itemName).filter(Boolean);
    putBack();
    // Another list was opened while this one was being read.
    if (listName(page) !== title) return null;
    const shown = countShown(page);
    return {
      title,
      items: names.slice(0, LIMITS.items),
      more: Math.max(0, names.length - LIMITS.items),
      missing: shown === null ? 0 : Math.max(0, shown - names.length),
    };
  }

  /** The list written into a link. The # keeps the names out of every server's logs. */
  const linkFor = ({ title, items }, path) => `https://zavqera.com${path}?utm_source=todo-mover#title=${encodeURIComponent(title)}&items=${items.map((item) => encodeURIComponent(item.replaceAll("|", "/"))).join("|")}`;
  const textFor = ({ title, items }) => [title, ...items.map((item) => `- ${item}`)].join("\n");
  /** A name a computer accepts for a file. */
  const fileName = (title) => `${title.replace(/[\\/:*?"<>|.]+/g, " ").replace(/\s+/g, " ").trim() || "list"}.txt`;

  return { listName, readList, linkFor, textFor, fileName };
})();
