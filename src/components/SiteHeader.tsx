"use client";
// The bar at the top of every page: name, sections, search, the React / Vue switch and the theme button.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FrameworkSwitch } from "./FrameworkSwitch";
import { ThemeToggle } from "./ThemeToggle";
import { SITE_NAME } from "../lib/site";

const SECTIONS = [
  { id: "docs", label: "Docs", href: "/docs/" },
  { id: "api", label: "API", href: "/api/" },
  { id: "demos", label: "Demos", href: "/demos/" },
];

/** Opens the search box (it listens for this event; see SearchDialog). */
export const OPEN_SEARCH_EVENT = "rg-open-search";

export function SiteHeader() {
  const path = usePathname() ?? "/";
  const section = SECTIONS.find((s) => path.startsWith(s.href))?.id ?? "";
  // The menu button opens the sidebar drawer on small screens, so it only exists where there is a sidebar
  const hasSidebar = section === "docs" || section === "api";
  const isMac = typeof navigator !== "undefined" && /mac/i.test(navigator.platform);

  return (
    <header className="site-header">
      {hasSidebar && (
        <button
          type="button"
          className="icon-button menu-button"
          aria-label="Open the menu"
          onClick={() => {
            const b = document.body;
            if (b.dataset.nav === "open") delete b.dataset.nav;
            else b.dataset.nav = "open";
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      )}
      <Link href="/" className="brand">
        {SITE_NAME}
      </Link>
      <nav className="header-nav" aria-label="Sections">
        {SECTIONS.map((s) => (
          <Link key={s.id} href={s.href} aria-current={section === s.id ? "page" : undefined}>
            {s.label}
          </Link>
        ))}
      </nav>
      <span className="header-spacer" />
      <button type="button" className="search-button" onClick={() => window.dispatchEvent(new Event(OPEN_SEARCH_EVENT))} aria-label="Search the documentation">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <span className="label">Search</span>
        <kbd suppressHydrationWarning>{isMac ? "⌘K" : "Ctrl K"}</kbd>
      </button>
      <FrameworkSwitch />
      <ThemeToggle />
    </header>
  );
}
