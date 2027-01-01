// Reads the list that is open in Microsoft To Do on the web: its name and the
// names of its open items. It reads the page only when it is asked to, and
// changes nothing in it.
//
// To Do has two views, and neither holds a long list whole. "List" adds rows as
// it is scrolled. "Grid", the usual one, also takes away the rows that are out
// of sight. So the reader walks down the list, remembers every item it meets,
// and then puts the list back where it was. The number beside the list in To
// Do's own menu tells whether everything was read. Seen on 30 December 2026.
globalThis.toDoReader = (() => {
  const LIMITS = { title: 90, text: 255, items: 300 };
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const clean = (value) => String(value ?? "").replace(/[\u0000-\u001f\u007f-\u009f\s]+/g, " ").trim();
  const cut = (value, max) => { const letters = [...clean(value)]; return letters.length <= max ? letters.join("") : `${letters.slice(0, max - 1).join("").trimEnd()}…`; };

  const ROW = ".grid-row, .taskItem";
  const isTicked = (row) => row.querySelector('[role="checkbox"][aria-checked]')?.getAttribute("aria-checked") === "true";
  /** The cell that holds the name in Grid has the item's own id, which stays when the row is drawn again. */
  const nameCell = (row) => row.querySelector('.titleColumnCell[id$="_title"]');
  const itemName = (row) => {
    const cell = nameCell(row);
    const name = cell ? cell.querySelector(".show-ellipsis") ?? cell.querySelector(".quickaction-cell") : row.querySelector(".taskItem-title");
    return cut(name?.textContent, LIMITS.text);
  };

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

  /** The part of the page that scrolls the list, or null when all of it is in sight. */
  function scrollerOf(page) {
    for (let box = page.querySelector(ROW)?.parentElement; box; box = box.parentElement) {
      if (box.scrollHeight > box.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(box).overflowY)) return box;
    }
    return null;
  }

  /** Every open item, in the order of the page. tell hears how many were met so far. */
  async function openItems(page, pause, tell) {
    const met = new Map();
    const look = () => {
      for (const row of page.querySelectorAll(ROW)) {
        const name = itemName(row);
        if (name) met.set(nameCell(row)?.id ?? row, isTicked(row) ? null : name);
      }
      return [...met.values()].filter(Boolean);
    };
    const box = scrollerOf(page);
    if (!box) return look();
    const before = box.scrollTop;
    const shown = countShown(page);
    box.scrollTop = 0;
    await wait(pause);
    let names = look();
    // At the bottom the list may still be waiting for rows, so it gets a few more turns.
    for (let still = 0; still < 6 && names.length !== shown; ) {
      const place = box.scrollTop;
      const known = met.size;
      box.scrollTop = place + box.clientHeight * 0.8;
      await wait(pause);
      names = look();
      tell(names.length);
      still = met.size === known && box.scrollTop <= place + 1 ? still + 1 : 0;
    }
    box.scrollTop = before;
    return names;
  }

  /** { title, items, more, missing } or null when no list is open. */
  async function readList(page = document, pause = 90, tell = () => {}) {
    const title = listName(page);
    if (!title) return null;
    const names = await openItems(page, pause, tell);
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
