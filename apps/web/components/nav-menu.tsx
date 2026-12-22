import type { ReactNode } from "react";
import { NavLink } from "./nav-link";

/**
 * A button in the header that opens a panel of links. A plain <details>, so it
 * opens before any script has loaded; components/mobile-nav-toggle.tsx closes
 * it on a click elsewhere, on Escape and when the page changes.
 */
export function NavMenu({ label, icon, wide = false, children }: { label: ReactNode; icon: ReactNode; wide?: boolean; children: ReactNode }) {
  return <details className={`nav-menu${wide ? " nav-menu-wide" : ""}`}>
    <summary className="nav-link">{icon}{label}<svg className="nav-menu-chevron" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
    <div className="nav-menu-panel">{children}</div>
  </details>;
}

export function NavMenuItem({ href, icon, name, hint }: { href: string; icon: ReactNode; name: ReactNode; hint?: ReactNode }) {
  return <NavLink href={href} className="nav-menu-item">
    <span className="nav-menu-icon">{icon}</span>
    <span><strong>{name}</strong>{hint && <small>{hint}</small>}</span>
  </NavLink>;
}
