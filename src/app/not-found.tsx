import Link from "next/link";
import { SiteFooter } from "../components/SiteFooter";

export default function NotFound() {
  return (
    <>
      <main className="home" id="main">
        <h1 className="page-title">This page does not exist</h1>
        <p className="lead">The address may have changed, or the page was renamed. Search for it (press / ), or start from one of these.</p>
        <p className="hero-actions">
          <Link className="btn" href="/docs/">
            Documentation
          </Link>
          <Link className="btn secondary" href="/api/">
            API reference
          </Link>
          <Link className="btn secondary" href="/demos/">
            Demos
          </Link>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
