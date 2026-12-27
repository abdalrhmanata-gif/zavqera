import Link from "next/link";
import { SignOutButton } from "./auth-form";
import { LanguageSwitcher } from "./language-switcher";
import { LocalizedFill, LocalizedText } from "./localized-text";
import { NavLink, WorkspaceNavLink } from "./nav-link";
import { NavMenu, NavMenuItem } from "./nav-menu";
import { NotificationBell } from "./notification-bell";
import { BrandMark } from "./brand-mark";
import { MobileNavToggle } from "./mobile-nav-toggle";
import { cache } from "react";
import { PLAN_LIMITS } from "../lib/billing-plans.mjs";
import { QUIT_LABELS } from "../lib/daily-quit.mjs";
import { SLAP_LABELS } from "../lib/slap-the-quit.mjs";
import { ThemeSwitcher } from "./theme-switcher";
import { isSupabaseConfigured } from "../lib/supabase/config";
import { createSupabaseServerClient, getAuthenticatedUser, readBillingOverview } from "../lib/supabase/server";

function NavIcon({ name }: { name: "steps" | "search" | "plus" | "business" | "templates" | "pricing" | "workspace" | "opportunities" | "analytics" | "calendar" | "assistant" | "proof" | "repeat" | "team" | "more" | "bell" }) {
  const common = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  switch (name) {
    case "search": return <svg {...common}><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></svg>;
    case "plus": return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>;
    case "business": return <svg {...common}><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V4h8v3M7 12h.01M12 12h.01M17 12h.01M7 16h.01M12 16h.01M17 16h.01" /></svg>;
    case "templates": return <svg {...common}><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></svg>;
    case "steps": return <svg {...common}><path d="m4 7 2 2 3-3M4 17l2 2 3-3M12 8h8M12 18h8" /></svg>;
    case "calendar": return <svg {...common}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>;
    case "proof": return <svg {...common}><path d="M12 3 5 6v5c0 4.6 2.9 8.2 7 10 4.1-1.8 7-5.4 7-10V6z" /><path d="m9 11.8 2.2 2.2L15.2 9.8" /></svg>;
    case "repeat": return <svg {...common}><path d="M4 11a8 8 0 0 1 14-4.500L20 9M20 13a8 8 0 0 1-14 4.500L4 15" /><path d="M20 4v5h-5M4 20v-5h5" /></svg>;
    case "team": return <svg {...common}><circle cx="9" cy="8" r="3.5" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5a3.5 3.5 0 0 1 0 6.500M17.5 14.300c2.1.8 3.5 2.9 3.5 5.7" /></svg>;
    case "more": return <svg {...common}><path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth={3} /></svg>;
    case "bell": return <svg {...common}><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg>;
    case "pricing": return <svg {...common}><path d="M12 3v18M17 7.5c0-1.7-2.1-3-5-3s-5 1.2-5 3 1.7 2.6 5 3 5 1.3 5 3.1-2 3.4-5 3.4-5-1.3-5-3" /></svg>;
    case "workspace": return <svg {...common}><path d="M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z" /></svg>;
    case "opportunities": return <svg {...common}><path d="M4 19V12M10 19V5M16 19V9M22 19V3" /></svg>;
    case "analytics": return <svg {...common}><path d="M3 3v18h18M7 15l4-5 3 3 5-7" /></svg>;
    case "assistant": return <svg {...common}><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z" /><path d="M18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8z" /></svg>;
  }
}

// Every /app route is behind the middleware. Rendering the workspace nav to a
// signed-out visitor meant each of those links silently bounced them to the
// sign-in page, which reads as a broken button. The header now follows the
// session: a visitor gets a short public nav and a clear way in, and only a
// signed-in user sees the workspace links.
// Read in the root layout rather than here: Next special-cases the default
// export of layout.tsx, so an async layout type-checks under the React 18
// types this project pins, while an async non-page component used as JSX does
// not reliably.
// One auth round trip per request, shared by everything the header reads.
const readCurrentUser = cache(async () => {
  if (!isSupabaseConfigured()) return null;
  try {
    // The same cached read the page and its repositories use.
    return await getAuthenticatedUser();
  } catch {
    // Treat an unreadable session as signed out rather than failing the page.
    return null;
  }
});

export async function readSignedIn(): Promise<boolean> {
  return Boolean(await readCurrentUser());
}

export type AccountSummary = { email: string; name: string | null; plan: string; used: number; limit: number };

/**
 * Who is signed in and how much AI they have left this month, for the
 * account menu. Anything unreadable leaves the menu with just the email and
 * the Free allowance rather than failing the page.
 */
export async function readAccountSummary(): Promise<AccountSummary | null> {
  const user = await readCurrentUser();
  if (!user?.email) return null;
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const rawName = typeof meta.full_name === "string" ? meta.full_name : typeof meta.name === "string" ? meta.name : "";
  const summary: AccountSummary = { email: user.email, name: rawName.trim() || null, plan: "free", used: 0, limit: PLAN_LIMITS.free };
  try {
    const row = await readBillingOverview();
    if (row) {
      summary.plan = row.plan ?? "free";
      summary.used = row.generations_used ?? 0;
      summary.limit = row.monthly_limit ?? PLAN_LIMITS.free;
    }
  } catch {
    // Keep the defaults.
  }
  return summary;
}

const PLAN_LABELS: Record<string, string> = { free: "Free", plus: "Plus", pro: "Pro", scale: "Scale" };

function AccountMenu({ account, billing, siteOperator }: { account: AccountSummary; billing: boolean; siteOperator: boolean }) {
  const display = account.name ?? account.email.split("@")[0];
  const left = Math.max(account.limit - account.used, 0);
  return (
    <details className="account-menu">
      <summary className="account-trigger">
        <span className="account-avatar" aria-hidden="true">{display.slice(0, 1).toUpperCase()}</span>
        <span className="account-trigger-name">{display}</span>
        <span className="visually-hidden"><LocalizedText en="Account" /></span>
      </summary>
      <div className="account-panel">
        <p className="account-identity">
          {account.name && <strong>{account.name}</strong>}
          <span>{account.email}</span>
        </p>
        <div className="account-usage">
          <span className="account-plan"><LocalizedText en={PLAN_LABELS[account.plan] ?? "Free"} /></span>
          <span><LocalizedFill en="{left} of {limit} AI drafts left this month" values={{ left, limit: account.limit }} /></span>
          <span className="account-meter" aria-hidden="true"><i style={{ width: `${account.limit ? Math.min(100, (left / account.limit) * 100) : 0}%` }} /></span>
        </div>
        <div className="account-links">
          {billing && <NavLink className="nav-link nav-billing" href="/app/billing"><NavIcon name="pricing" /><LocalizedText en="Billing" /></NavLink>}
          <NavLink className="nav-link nav-own-templates" href="/app/templates"><NavIcon name="templates" /><LocalizedText en="Your templates" /></NavLink>
          <NavLink className="nav-link nav-calendar" href="/app/calendar"><NavIcon name="calendar" /><LocalizedText en="Your calendar" /></NavLink>
          <NavLink className="nav-link nav-connections" href="/app/connections"><NavIcon name="assistant" /><LocalizedText en="Connected AI apps" /></NavLink>
          <NavLink className="nav-link nav-team" href="/app/team"><NavIcon name="workspace" /><LocalizedText en="Team" /></NavLink>
          {siteOperator && <NavLink className="nav-link nav-analytics" href="/app/analytics"><NavIcon name="analytics" /><LocalizedText en="Website analytics" /></NavLink>}
        </div>
        <SignOutButton />
      </div>
    </details>
  );
}

/**
 * Whether the signed-in account is one of the people who run the site. Only
 * decides whether the menu offers the analytics page; the page's data is
 * guarded in the database whatever this returns. Anything but a plain yes —
 * an error, a database that does not have the function yet — hides the link.
 */
export async function readSiteOperator(): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  try {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase.rpc("is_site_operator");
    return data === true;
  } catch {
    return false;
  }
}

export function Shell({ children, signedIn = false, siteOperator = false, billing = false, sharedWorkspace = null, account = null, navLabel = "Primary navigation", guidesHref = "/guides", gameHref = "/took-longer", promptsHref = "/prompts" }: { children: React.ReactNode; signedIn?: boolean; siteOperator?: boolean; billing?: boolean; sharedWorkspace?: { ownerEmail: string; role: string } | null; account?: AccountSummary | null; navLabel?: string; guidesHref?: string; gameHref?: string; promptsHref?: string }) {
  return (
    <div className="site-shell">
      <header className="topbar">
        <Link className="brand" href="/" prefetch={false}>
          <BrandMark />
          <span className="brand-wordmark">ZAVQERA</span>
          <span className="brand-subtitle"><LocalizedText en="TEAM CHECKLISTS" /></span>
          <span className="visually-hidden"><LocalizedText en="Home" /></span>
        </Link>
        <MobileNavToggle />
        <nav id="primary-nav" className="primary-nav" aria-label={navLabel}>
          {/* 1 Dec 2026: a visitor saw nine workspace links that each sent
              them to the sign-in form, which read as a broken site.
              22 Dec 2026: with those gone the site looked smaller than it is.
              The Product menu now names everything a member has, and each
              entry opens a page that explains it: no link here asks for an
              account. */}
          {signedIn ? <>
            <Link className="nav-link nav-new-mission" href="/app/missions/new" prefetch={false}><NavIcon name="plus" /><LocalizedText en="New checklist" /></Link>
            <WorkspaceNavLink />
            <NavLink className="nav-link nav-business" href="/app/business"><NavIcon name="business" /><LocalizedText en="Business" /></NavLink>
            <NavLink className="nav-link nav-calendar" href="/app/calendar"><NavIcon name="calendar" /><LocalizedText en="Calendar" /></NavLink>
            <NavLink className="nav-link nav-templates" href="/templates"><NavIcon name="templates" /><LocalizedText en="Templates" /></NavLink>
            <NavMenu label={<LocalizedText en="More" />} icon={<NavIcon name="more" />}>
              <NavMenuItem href="/app/opportunities" icon={<NavIcon name="opportunities" />} name={<LocalizedText en="Opportunity Intelligence" />} />
              <NavMenuItem href="/app/team" icon={<NavIcon name="team" />} name={<LocalizedText en="Team" />} />
              <NavMenuItem href="/app/lists" icon={<NavIcon name="steps" />} name={<LocalizedText en="Shared lists" />} />
              <NavMenuItem href="/checklists" icon={<NavIcon name="steps" />} name={<LocalizedText en="Checklists" />} />
              <NavMenuItem href="/tools" icon={<NavIcon name="templates" />} name={<LocalizedText en="Free tools" />} />
              <NavMenuItem href="/ai" icon={<NavIcon name="assistant" />} name={<LocalizedText en="AI assistants" />} />
              <NavMenuItem href="/pricing" icon={<NavIcon name="pricing" />} name={<LocalizedText en="Pricing" />} />
            </NavMenu>
            <Link className="nav-link nav-search nav-icon-only" href="/app#mission-search" prefetch={false}><NavIcon name="search" /><span><LocalizedText en="Search" /></span></Link>
          </> : <>
            <NavMenu wide label={<LocalizedText en="Product" />} icon={<NavIcon name="workspace" />}>
              <NavMenuItem href="/try" icon={<NavIcon name="plus" />} name={<LocalizedText en="New checklist" />} hint={<LocalizedText en="Paste a plan or describe a goal" />} />
              <NavMenuItem href="/features#proof" icon={<NavIcon name="proof" />} name={<LocalizedText en="Proof and client report" />} hint={<LocalizedText en="A note, a link or a photo on every step" />} />
              <NavMenuItem href="/features#team" icon={<NavIcon name="team" />} name={<LocalizedText en="Team and step owners" />} hint={<LocalizedText en="Helpers finish a step from an email" />} />
              <NavMenuItem href="/features#calendar" icon={<NavIcon name="calendar" />} name={<LocalizedText en="Calendar" />} hint={<LocalizedText en="Google, iPhone, Mac and Outlook" />} />
              <NavMenuItem href="/features#repeat" icon={<NavIcon name="repeat" />} name={<LocalizedText en="Checklists that repeat" />} hint={<LocalizedText en="Every day, week or month" />} />
              <NavMenuItem href="/features#attention" icon={<NavIcon name="bell" />} name={<LocalizedText en="Notifications" />} hint={<LocalizedText en="What is late and what is due" />} />
              <NavMenuItem href="/features#opportunities" icon={<NavIcon name="opportunities" />} name={<LocalizedText en="Opportunity Intelligence" />} hint={<LocalizedText en="Compare opportunities before committing" />} />
              <NavMenuItem href="/templates" icon={<NavIcon name="templates" />} name={<LocalizedText en="Templates" />} hint={<LocalizedText en="Build on a proven starting point" />} />
              <Link className="nav-menu-all" href="/features" prefetch={false}><LocalizedText en="See everything ZAVQERA does" /></Link>
            </NavMenu>
            <NavLink className="nav-link nav-checklists" href="/checklists"><NavIcon name="steps" /><LocalizedText en="Checklists" /></NavLink>
            <NavLink className="nav-link nav-tools" href="/tools"><NavIcon name="templates" /><LocalizedText en="Free tools" /></NavLink>
            <NavLink className="nav-link nav-ai" href="/ai"><NavIcon name="assistant" /><LocalizedText en="AI assistants" /></NavLink>
            <NavLink className="nav-link nav-pricing" href="/pricing"><NavIcon name="pricing" /><LocalizedText en="Pricing" /></NavLink>
          </>}
          {signedIn && <NotificationBell />}
          <LanguageSwitcher />
          <ThemeSwitcher />
          {signedIn
            ? (account ? <AccountMenu account={account} billing={billing} siteOperator={siteOperator} /> : <SignOutButton />)
            : <>
              <Link className="nav-link nav-sign-in" href="/auth/sign-in"><LocalizedText en="Sign in" /></Link>
              <Link className="button button-small nav-start-free" href="/auth/sign-up"><LocalizedText en="Start free" /></Link>
            </>}
        </nav>
      </header>
      {/* Someone who accepted an invitation sees another person's missions in
          place of their own. Without this band that reads as their own work
          having gone. */}
      {sharedWorkspace && <div className="shared-workspace-band" role="status">
        <span><LocalizedFill en="You are in the workspace shared by {email}." values={{ email: sharedWorkspace.ownerEmail }} />{sharedWorkspace.role === "viewer" && <> <LocalizedText en="You can view it but not change it." /></>}</span>
        <Link href="/app/team" prefetch={false}><LocalizedText en="Switch workspace" /></Link>
      </div>}
      <main>{children}</main>
      <footer className="footer">
        {/* The map of the site, on every page: grouped by what a visitor is
            looking for, so the home page does not have to list it all. */}
        <div className="footer-brand">
          <span className="footer-name"><BrandMark size={26} /> <span translate="no">{BRAND}</span></span>
          <p><LocalizedText en="Checklists for small teams, with an owner and proof on every step." /></p>
        </div>
        <FooterGroup heading={<LocalizedText en="Product" />}>
          <Link href="/features" prefetch={false}><LocalizedText en="Features" /></Link>
          <Link href="/chatgpt-to-team-checklist" prefetch={false} hrefLang="en"><LocalizedText en="ChatGPT plan to checklist" /></Link>
          <Link href="/checklist-app-with-photo-proof" prefetch={false} hrefLang="en"><LocalizedText en="Checklists with photo proof" /></Link>
          <Link href="/checklists" prefetch={false}><LocalizedText en="Checklists" /></Link>
          <Link href="/templates" prefetch={false}><LocalizedText en="Templates" /></Link>
          <Link href="/ai" prefetch={false}><LocalizedText en="AI assistants" /></Link>
          <Link href="/extension" prefetch={false}><LocalizedText en="Browser extension" /></Link>
          <Link href="/pricing" prefetch={false}><LocalizedText en="Pricing" /></Link>
        </FooterGroup>
        <FooterGroup heading={<LocalizedText en="Free tools" />}>
          <Link href="/shared-list" prefetch={false}><LocalizedText en="Shared grocery list" /></Link>
          <Link href="/live-checklist" prefetch={false}><LocalizedText en="Shared checklist" /></Link>
          <Link href="/ask" prefetch={false}><LocalizedText en="Send someone a task" /></Link>
          <Link href="/sop-generator" prefetch={false}><LocalizedText en="SOP generator" /></Link>
          <Link href="/duty-rota-generator" prefetch={false}><LocalizedText en="Duty rota generator" /></Link>
          <Link href="/raci-matrix-generator" prefetch={false}><LocalizedText en="RACI matrix generator" /></Link>
          <Link href="/handover-template" prefetch={false}><LocalizedText en="Handover template" /></Link>
          <Link href="/tools" prefetch={false}><LocalizedText en="All free tools" /></Link>
        </FooterGroup>
        <FooterGroup heading={<LocalizedText en="Research and play" />}>
          <Link href="/data" prefetch={false} hrefLang="en"><LocalizedText en="Data reports" /></Link>
          <Link href="/deadlines" prefetch={false}><LocalizedText en="Deadline Study" /></Link>
          <Link href="/promises" prefetch={false}><LocalizedText en="Promise Tracker" /></Link>
          <Link href="/resolutions" prefetch={false}><LocalizedText en="Resolutions 2027" /></Link>
          <Link href="/who-quits-first" prefetch={false} hrefLang="en"><bdi lang="en">Who quits first?</bdi></Link>
          <Link href="/quit" prefetch={false} hrefLang="en"><bdi lang="en">{QUIT_LABELS.name}</bdi></Link>
          <Link href="/slap-the-quit" prefetch={false} hrefLang="en"><bdi lang="en">{SLAP_LABELS.title}</bdi></Link>
          <Link href={gameHref} prefetch={false}><LocalizedText en="Daily game" /></Link>
        </FooterGroup>
        <FooterGroup heading={<LocalizedText en="Learn" />}>
          <Link href={guidesHref} prefetch={false}><LocalizedText en="Guides" /></Link>
          <Link href={promptsHref} prefetch={false}><LocalizedText en="Free prompts" /></Link>
          <Link href="/compare" prefetch={false}><LocalizedText en="Compare checklist tools" /></Link>
          <Link href="/compare/zavqera-vs-chatgpt-claude-gemini" prefetch={false}><LocalizedText en="Compare with ChatGPT, Claude and Gemini" /></Link>
        </FooterGroup>
        <div className="footer-legal">
          <a href="mailto:hello@zavqera.com">{CONTACT}</a>
          <Link href="/privacy" prefetch={false}><LocalizedText en="Privacy" /></Link>
          <Link href="/terms" prefetch={false}><LocalizedText en="Terms" /></Link>
        </div>
      </footer>
    </div>
  );
}

const BRAND = "ZAVQERA";
const CONTACT = "hello@zavqera.com";

function FooterGroup({ heading, children }: { heading: React.ReactNode; children: React.ReactNode }) {
  return <div className="footer-group">
    <strong>{heading}</strong>
    {children}
  </div>;
}

export function StatusPill({ status, label: shown }: { status: string; label?: string }) {
  // This pill describes one mission, so Norwegian wants the singular "Aktiv".
  // The metric cards count missions and want "Aktive". Same English word, two
  // Norwegian ones, so the key carries its context; see translate().
  const label = status === "WAITING" ? <LocalizedText en="Needs input" />
    : status === "ACTIVE" ? <LocalizedText en="Active|one mission" />
    : status === "COMPLETED" ? <LocalizedText en="Completed|one mission" />
    : status;
  // A mission page passes its exact lifecycle state ("Draft", "Checking the
  // evidence"); lists keep the three broad groups.
  return <span className={`status status-${status.toLowerCase()}`}>{shown ?? label}</span>;
}
