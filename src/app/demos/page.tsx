// /demos/: every demo, each with a short description and a link to its own page.
import type { Metadata } from "next";
import { canonical } from "../../lib/site";
import Link from "next/link";
import { SiteFooter } from "../../components/SiteFooter";
import { demos } from "../../lib/docs";

export const metadata: Metadata = {
  title: "Demos",
  description: "Every demo of react-gridix running live, with its source code.",
  alternates: canonical("/demos/"),
};

export default function DemosIndex() {
  return (
    <>
      <main className="home" id="main">
        <h1 className="page-title">Demos</h1>
        <p className="lead">Each one is the real component running in your browser, with its source next to it.</p>
        <ul className="demo-list">
          {demos.map((d) => (
            <li key={d.id}>
              <h2>
                <Link href={`/demos/${d.id}/`}>{d.title}</Link>
              </h2>
              <p>{d.blurb}</p>
              <Link className="btn secondary" href={`/demos/${d.id}/`}>
                Open
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </>
  );
}
