// The search: a small scorer over the generated index. No library: the index is a few hundred kilobytes, searched in the browser.
import type { SearchEntry } from "./types";

export interface SearchHit {
  entry: SearchEntry;
  score: number;
  /** The text around the first match, cut into parts so it can be shown with the match marked. */
  snippet: { text: string; match: boolean }[];
}

/** The words of a query: lower case, no empty parts. */
export const tokenize = (query: string): string[] => query.toLowerCase().split(/[\s,]+/).filter(Boolean);

/** Cuts `text` around the first word that matches and marks the matches. */
export function snippetOf(text: string, words: string[], length = 120): SearchHit["snippet"] {
  const lower = text.toLowerCase();
  let at = -1;
  for (const w of words) {
    const i = lower.indexOf(w);
    if (i !== -1 && (at === -1 || i < at)) at = i;
  }
  const start = at <= 20 ? 0 : at - 20;
  const slice = text.slice(start, start + length);
  const prefix = start > 0 ? "…" : "";
  if (words.length === 0) return [{ text: prefix + slice, match: false }];
  // Mark every word in the slice
  const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "ig");
  const parts: SearchHit["snippet"] = [];
  let last = 0;
  for (const m of slice.matchAll(re)) {
    const i = m.index ?? 0;
    if (i > last) parts.push({ text: (last === 0 ? prefix : "") + slice.slice(last, i), match: false });
    parts.push({ text: m[0], match: true });
    last = i + m[0].length;
  }
  if (last < slice.length) parts.push({ text: (last === 0 ? prefix : "") + slice.slice(last), match: false });
  return parts;
}

/**
 * Scores an entry for a query. Every word must appear somewhere (title, heading or text); a word in the title counts most,
 * in the heading next, in the text least. A word equal to a property name (`fill`, `rowSelection`) is a strong match.
 */
export function scoreEntry(entry: SearchEntry, words: string[]): number {
  const title = entry.t.toLowerCase();
  const heading = entry.h.toLowerCase();
  const text = entry.x.toLowerCase();
  // For "DataGridProps.rowSelection" the name that matters is the part after the dot
  const name = title.includes(".") ? title.slice(title.lastIndexOf(".") + 1) : title;
  let total = 0;
  for (const w of words) {
    let s = 0;
    if (name === w) s += 14;
    else if (name.startsWith(w)) s += 9;
    else if (title.includes(w)) s += 6;
    if (heading.includes(w)) s += 4;
    if (text.includes(w)) s += 1;
    if (s === 0) return 0; // the word is nowhere in this entry
    total += s;
  }
  // Pages and API entries before the properties of an interface; headings of a page after its start
  if (!entry.h && entry.k !== "api") total += 2;
  return total;
}

/** The best entries for `query` (at most `limit`). */
export function search(entries: SearchEntry[], query: string, limit = 14): SearchHit[] {
  const words = tokenize(query);
  if (words.length === 0) return [];
  const hits: SearchHit[] = [];
  for (const entry of entries) {
    const score = scoreEntry(entry, words);
    if (score > 0) hits.push({ entry, score, snippet: [] });
  }
  hits.sort((a, b) => b.score - a.score || a.entry.t.length - b.entry.t.length);
  const seen = new Set<string>();
  const top: SearchHit[] = [];
  for (const h of hits) {
    if (seen.has(h.entry.u)) continue;
    seen.add(h.entry.u);
    h.snippet = snippetOf(h.entry.x, words);
    top.push(h);
    if (top.length >= limit) break;
  }
  return top;
}
