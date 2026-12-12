// /docs/: the start of the documentation, with every group and page listed.
import type { Metadata } from "next";
import { canonical } from "../../lib/site";
import Link from "next/link";
import { docs } from "../../lib/docs";

export const metadata: Metadata = {
  title: "Documentation",
  description: "Everything about react-gridix: installation, a guide to every feature, and the complete reference of the DataGrid.",
  alternates: canonical("/docs/"),
};

export default function DocsIndex() {
  return (
    <main className="main" id="main">
      <article className="doc">
        <h1 className="page-title">Documentation</h1>
        <div className="lead" data-fw="react" dangerouslySetInnerHTML={{ __html: docs.introHtml }} />
        <p className="lead" data-fw="vue">
          vue-gridix is the Vue 3 version of react-gridix: the same grid, the same CSS, the same feature switches. Start with the Introduction below, or search for a topic.
        </p>
        {docs.nav.map((g) => (
          // data-fw: the stylesheet shows the groups of the selected framework only
          <section key={g.id} data-fw={g.framework} style={{ marginBottom: 36 }}>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: 24, margin: "0 0 10px" }}>{g.title}</h2>
            <ul className="group-list">
              {g.items.map((i) => (
                <li key={i.href}>
                  <Link href={i.href}>{i.title}</Link>
                  <span>{docs.pages[i.slug]?.description}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </article>
    </main>
  );
}
