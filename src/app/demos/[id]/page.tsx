// One demo on its own page.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LiveDemo } from "../../../components/LiveDemo";
import { SiteFooter } from "../../../components/SiteFooter";
import { demoById, demos, docs } from "../../../lib/docs";
import { canonical } from "../../../lib/site";

interface Params {
  id: string;
}

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return demos.map((d) => ({ id: d.id }));
}

export async function generateMetadata({ params }: { params: Promise<Params> | Params }): Promise<Metadata> {
  const d = demoById((await params).id);
  return d ? { title: `${d.title} (demo)`, description: d.blurb, alternates: canonical(`/demos/${d.id}/`) } : {};
}

export default async function DemoPage({ params }: { params: Promise<Params> | Params }) {
  const d = demoById((await params).id);
  if (!d) notFound();
  // The documentation pages that show this demo
  const pages = docs.order.map((s) => docs.pages[s]).filter((p) => p.demos.includes(d.id));
  return (
    <>
      <main className="home" id="main">
        <p className="crumb">
          <Link href="/demos/">Demos</Link> / {d.title}
        </p>
        <h1 className="page-title">{d.title}</h1>
        <p className="lead">{d.blurb}</p>
        <LiveDemo id={d.id} title={d.label} sourceHtml={d.sourceHtml} file={d.file} />
        {pages.length > 0 && (
          <section>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: 20, margin: "0 0 8px" }}>Where it is explained</h2>
            <ul className="group-list">
              {pages.slice(0, 12).map((p) => (
                <li key={p.slug}>
                  <Link href={p.href}>{p.title}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
