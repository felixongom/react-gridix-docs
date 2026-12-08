// A TypeScript type written out, with every name that has its own page in the API reference turned into a link.
// `Array<ColumnDef<T> | ColumnGroupDef<T>>` links ColumnDef and ColumnGroupDef. Server component: it runs at build time.
import Link from "next/link";
import { api } from "../lib/docs";

const known = new Set(api.names);

export function TypeText({ type, self }: { type: string; self?: string }) {
  // Splits into identifiers and everything between them, keeping both
  const parts = type.split(/([A-Za-z_$][\w$]*)/g);
  return (
    <span className="type">
      {parts.map((p, i) =>
        known.has(p) && p !== self ? (
          <Link key={i} href={`/api/${p}/`}>
            {p}
          </Link>
        ) : (
          p
        ),
      )}
    </span>
  );
}
