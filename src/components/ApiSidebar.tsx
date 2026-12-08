"use client";
// The left column of the API reference: every exported name, by group, with a filter.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { closeDrawer } from "./Sidebar";

export function ApiSidebar({ groups }: { groups: { title: string; names: string[] }[] }) {
  const path = usePathname() ?? "";
  const [query, setQuery] = useState("");

  useEffect(() => {
    closeDrawer();
  }, [path]);

  const q = query.trim().toLowerCase();
  const shown = groups.map((g) => ({ ...g, names: q ? g.names.filter((n) => n.toLowerCase().includes(q)) : g.names })).filter((g) => g.names.length);

  return (
    <>
      <aside className="sidebar" aria-label="API reference">
        <input className="filter" type="search" placeholder="Filter names" aria-label="Filter names" value={query} onChange={(e) => setQuery(e.target.value)} />
        <ul>
          <li>
            <Link href="/api/" aria-current={path.replace(/\/$/, "") === "/api" ? "page" : undefined}>
              All names
            </Link>
          </li>
        </ul>
        {shown.length === 0 && <p className="search-empty">No name matches “{query}”.</p>}
        {shown.map((g) => (
          <div key={g.title}>
            <h2>{g.title}</h2>
            <ul className="api-names">
              {g.names.map((n) => (
                <li key={n}>
                  <Link href={`/api/${n}/`} aria-current={path.replace(/\/$/, "").endsWith(`/api/${n}`) ? "page" : undefined}>
                    {n}
                  </Link>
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
