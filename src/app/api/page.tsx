// /api/: every exported name, by group, with a line each. The text comes from the TSDoc comments in src/.
import type { Metadata } from "next";
import { canonical } from "../../lib/site";
import Link from "next/link";
import { api, apiByName } from "../../lib/docs";

export const metadata: Metadata = {
  title: "API reference",
  description: "Every component, interface, type and constant that react-gridix exports, with its properties, defaults and examples.",
  alternates: canonical("/api/"),
};

export default function ApiIndex() {
  return (
    <main className="main" id="main">
      <article className="doc">
        <h1 className="page-title">API reference</h1>
        <p className="lead">{api.names.length} exported names, written from the comments in the source. Press / to search them.</p>
        {api.groups.map((g) => (
          <section key={g.title}>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: 22, margin: "28px 0 10px" }}>{g.title}</h2>
            <ul className="api-group-list">
              {g.names.map((n) => (
                <li key={n}>
                  <code>
                    <Link href={`/api/${n}/`}>{n}</Link>
                  </code>
                  <span>{apiByName(n)?.summary}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </article>
    </main>
  );
}
