"use client";
// The left column of the docs: every page, grouped, with a filter. The DataGrid reference has 73 parts, so it folds.
// On small screens the same column is a drawer, opened by the menu button of the header (body[data-nav="open"]).
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { NavGroup, NavItem } from "../lib/types";
import { useFramework } from "../lib/framework";

const same = (a: string, b: string) => a.replace(/\/$/, "") === b.replace(/\/$/, "");
const matches = (item: NavItem, q: string): boolean => item.title.toLowerCase().includes(q) || !!item.children?.some((c) => matches(c, q));

/** The item as the filter leaves it: a folded branch keeps only the children that match (all of them when the branch's own title matches). */
const narrow = (item: NavItem, q: string): NavItem => {
  if (!item.children || item.title.toLowerCase().includes(q)) return item;
  return { ...item, children: item.children.filter((c) => matches(c, q)) };
};

/** The drawer closes after any navigation and when the scrim is clicked. */
export const closeDrawer = () => {
  delete document.body.dataset.nav;
};

function Branch({ item, path, forceOpen }: { item: NavItem; path: string; forceOpen: boolean }) {
  const inside = same(path, item.href) || !!item.children?.some((c) => same(path, c.href));
  const [open, setOpen] = useState(inside);
  // Opens when the reader arrives inside the branch by a link or a search
  useEffect(() => {
    if (inside) setOpen(true);
  }, [inside]);
  return (
    <details open={open || forceOpen} onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)}>
      <summary>
        <Link href={item.href} aria-current={same(path, item.href) ? "page" : undefined}>
          {item.title}
        </Link>
      </summary>
      <ul>
        {item.children!.map((c) => (
          <li key={c.href}>
            <Link href={c.href} aria-current={same(path, c.href) ? "page" : undefined}>
              {c.title}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}

export function Sidebar({ nav }: { nav: NavGroup[] }) {
  const path = usePathname() ?? "";
  const [query, setQuery] = useState("");
  // Only the groups of the selected framework (React or Vue) are listed
  const framework = useFramework();
  const shown = useMemo(() => nav.filter((g) => !g.framework || g.framework === framework), [nav, framework]);

  useEffect(() => {
    closeDrawer();
  }, [path]);

  const q = query.trim().toLowerCase();
  const groups = useMemo(() => (q ? shown.map((g) => ({ ...g, items: g.items.filter((i) => matches(i, q)).map((i) => narrow(i, q)) })).filter((g) => g.items.length) : shown), [shown, q]);

  return (
    <>
      <aside className="sidebar" aria-label="Documentation">
        <input className="filter" type="search" placeholder="Filter pages" aria-label="Filter pages" value={query} onChange={(e) => setQuery(e.target.value)} />
        {groups.length === 0 && <p className="search-empty">No page matches “{query}”.</p>}
        {groups.map((g) => (
          <div key={g.id}>
            <h2>{g.title}</h2>
            <ul>
              {g.items.map((item) => (
                <li key={item.href}>
                  {item.children?.length ? (
                    <Branch item={item} path={path} forceOpen={!!q} />
                  ) : (
                    <Link href={item.href} aria-current={same(path, item.href) ? "page" : undefined}>
                      {item.title}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </aside>
      <div className="sidebar-scrim" onClick={closeDrawer} aria-hidden="true" />
    </>
  );
}
