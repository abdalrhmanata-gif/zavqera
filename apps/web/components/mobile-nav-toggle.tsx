"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { LocalizedText } from "./localized-text";

const PANELS = ":is(details.account-menu, details.nav-menu)[open]";

/** Close every open header panel except one that holds `keep`. */
function closePanels(keep: Element | null = null) {
  document.querySelectorAll(PANELS).forEach((menu) => {
    if (!keep || !menu.contains(keep)) menu.removeAttribute("open");
  });
}

/**
 * On a phone the full navigation filled the first screen before any of the
 * page showed. Below 1200px it now folds behind this button; above that the
 * button is hidden and the navigation is always shown. The state lives on
 * the header as a class so the server-rendered links stay as they are.
 */
export function MobileNavToggle() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // A page change, a click anywhere else or Escape also closes the header's
  // panels, which are plain <details> and would otherwise stay open.
  useEffect(() => {
    setOpen(false);
    closePanels();
  }, [pathname]);
  useEffect(() => {
    // A link to a section of the page already open changes no path, so a
    // chosen link closes its own panel too.
    function onClick(event: MouseEvent) {
      const target = event.target as Element;
      closePanels(target.closest("a") ? null : target);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      const open = document.querySelector<HTMLElement>(`${PANELS} > summary`);
      closePanels();
      open?.focus();
    }
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);
  useEffect(() => {
    document.querySelector(".topbar")?.classList.toggle("nav-open", open);
  }, [open]);

  return (
    <button type="button" className="nav-toggle" aria-expanded={open} aria-controls="primary-nav" onClick={() => setOpen((value) => !value)}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
      </svg>
      <span className="visually-hidden"><LocalizedText en="Menu" /></span>
    </button>
  );
}
