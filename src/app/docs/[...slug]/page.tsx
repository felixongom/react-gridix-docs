// One page of the documentation. All pages are made at build time from DOCUMENTATION.md and README.md (see scripts/build-content.mjs).
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FrameworkSync } from "../../../components/FrameworkSync";
import { LiveDemo } from "../../../components/LiveDemo";
import { PrevNext } from "../../../components/PrevNext";
import { Toc } from "../../../components/Toc";
import { demoById, docs, pageBySlug } from "../../../lib/docs";
import { canonical, repoFile } from "../../../lib/site";

interface Params {
  slug: string[];
}

export const dynamicParams = false; // only the pages that exist; anything else is the 404 page

export function generateStaticParams(): Params[] {
  return docs.order.map((s) => ({ slug: s.split("/") }));
}

export async function generateMetadata({ params }: { params: Promise<Params> | Params }): Promise<Metadata> {
  const page = pageBySlug((await params).slug.join("/"));
  if (!page) return {};
  return {
    title: page.title,
    description: page.description,
    alternates: canonical(page.href),
    openGraph: { title: page.title, description: page.description, type: "article" },
  };
}

export default async function DocPage({ params }: { params: Promise<Params> | Params }) {
  const page = pageBySlug((await params).slug.join("/"));
  if (!page) notFound();
  const parent = page.parent ? docs.pages[page.parent] : null;
  const edit = repoFile(page.source);

  return (
    <main className="main" id="main">
      <article className="doc">
        {/* A Vue page switches the framework switch to Vue; a React page says so when Vue is selected (the stylesheet shows it) */}
        {page.framework === "vue" ? (
          <FrameworkSync id="vue" />
        ) : (
          <p className="fw-note">
            This page documents <strong>react-gridix</strong>. <Link href="/docs/vue/introduction/">Open the Vue guide</Link> for vue-gridix.
          </p>
        )}
        {parent && (
          <p className="crumb">
            <Link href={parent.href}>{parent.title}</Link> / {page.title}
          </p>
        )}
        <h1 className="page-title" id={page.titleId}>
          {page.title}
        </h1>
        {page.description && !page.children && <p className="lead">{page.description}</p>}

        {page.demos.map((id) => {
          const d = demoById(id);
          return d ? <LiveDemo key={id} id={d.id} title={d.title} blurb={d.blurb} sourceHtml={d.sourceHtml} file={d.file} link /> : null;
        })}

        {page.html && <div className="prose" dangerouslySetInnerHTML={{ __html: page.html }} />}

        {/* The DataGrid reference is a landing page for its 73 parts */}
        {page.children && (
          <>
            <p className="lead">{page.description}</p>
            <ul className="group-list">
              {page.children.map((c) => (
                <li key={c.slug}>
                  <Link href={docs.pages[c.slug]?.href ?? "/docs/"}>{c.title}</Link>
                  <span>{c.description}</span>
                </li>
              ))}
            </ul>
          </>
        )}

        {edit && (
          <p className="edit-link">
            <a href={edit} target="_blank" rel="noreferrer">
              Edit this text in {page.source}
            </a>
          </p>
        )}
        <PrevNext page={page} />
      </article>
      <Toc headings={page.headings} />
    </main>
  );
}
