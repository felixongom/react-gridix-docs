"use client";
// The search box. A native <dialog> (focus trap, Esc and backdrop for free) over the index in public/search-index.json,
// which is fetched the first time the box opens. Opens with Ctrl/Cmd+K, with "/", or from the button in the header.
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { OPEN_SEARCH_EVENT } from "./SiteHeader";
import { search, type SearchHit } from "../lib/search";
import { BASE_PATH } from "../lib/site";
import type { SearchEntry } from "../lib/types";

const GROUPS: { kind: SearchEntry["k"]; title: string }[] = [
  { kind: "doc", title: "Documentation" },
  { kind: "api", title: "API reference" },
  { kind: "demo", title: "Demos" },
];

export function SearchDialog() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const open = () => {
    const d = dialog.current;
    if (!d || d.open) return;
    d.showModal();
    input.current?.focus();
    input.current?.select();
  };
  const close = () => dialog.current?.close();

  // Fetch the index once, the first time the box opens
  const load = () => {
    if (entries || failed) return;
    fetch(`${BASE_PATH}/search-index.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: SearchEntry[]) => setEntries(data))
      .catch(() => setFailed(true));
  };

  useEffect(() => {
    const onOpen = () => {
      load();
      open();
    };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpen();
      } else if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        onOpen();
      }
    };
    window.addEventListener(OPEN_SEARCH_EVENT, onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(OPEN_SEARCH_EVENT, onOpen);
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entries, failed]);

  const hits = useMemo(() => (entries ? search(entries, query, 18) : []), [entries, query]);
  // The results are shown by group, so the arrow keys must walk them in that same order
  // The group that holds the best match comes first (a query for `rowSelection` puts the API group on top, "sorting" the docs)
  const grouped = useMemo(
    () =>
      GROUPS.map((g) => ({ ...g, hits: hits.filter((h) => h.entry.k === g.kind) }))
        .filter((g) => g.hits.length)
        .sort((a, b) => b.hits[0].score - a.hits[0].score),
    [hits],
  );
  const flat: SearchHit[] = useMemo(() => grouped.flatMap((g) => g.hits), [grouped]);

  useEffect(() => setActive(0), [query]);
  // Keeps the selected result in view while the arrow keys move
  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const go = (hit: SearchHit | undefined) => {
    if (!hit) return;
    close();
    router.push(hit.entry.u);
  };

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, flat.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Escape") {
      // A search field would use the first Escape to clear its text; one press should close the box
      e.preventDefault();
      close();
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(flat[active]);
    }
  };

  return (
    <dialog
      ref={dialog}
      className="search-dialog"
      aria-label="Search"
      onClick={(e) => {
        if (e.target === dialog.current) close(); // a click on the backdrop
      }}
    >
      <input
        ref={input}
        className="search-input"
        type="search"
        role="combobox"
        aria-expanded={flat.length > 0}
        aria-controls="search-results"
        aria-activedescendant={flat[active] ? `hit-${active}` : undefined}
        placeholder="Search the docs, the API and the demos"
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={onInputKey}
      />
      <div id="search-results" className="search-results" role="listbox" ref={list}>
        {failed && <p className="search-empty">The search index could not be loaded. Reload the page and try again.</p>}
        {!failed && !entries && <p className="search-empty">Loading…</p>}
        {entries && query.trim() === "" && <p className="search-empty">Type a word, such as “fill”, “rowSelection” or “pdf”.</p>}
        {entries && query.trim() !== "" && flat.length === 0 && <p className="search-empty">Nothing found for “{query}”. Try fewer or shorter words.</p>}
        {grouped.map((g) => (
          <div key={g.kind} role="presentation">
            <h3>{g.title}</h3>
            {g.hits.map((h) => {
              const index = flat.indexOf(h);
              return (
                <a
                  key={h.entry.u}
                  id={`hit-${index}`}
                  role="option"
                  href={`${BASE_PATH}${h.entry.u}`}
                  aria-selected={index === active}
                  onMouseMove={() => setActive(index)}
                  onClick={(e) => {
                    e.preventDefault();
                    go(h);
                  }}
                >
                  <span className="hit-title">
                    {h.entry.t}
                    {h.entry.h && <span className="hit-where"> · {h.entry.h}</span>}
                  </span>
                  <span className="hit-text">
                    {h.snippet.map((p, i) => (p.match ? <mark key={i}>{p.text}</mark> : <span key={i}>{p.text}</span>))}
                  </span>
                </a>
              );
            })}
          </div>
        ))}
      </div>
    </dialog>
  );
}
