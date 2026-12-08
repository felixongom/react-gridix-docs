// The home page: what the package is, a live grid you can switch features on in, and the way into the docs.
import Link from "next/link";
import { HomeTry } from "../components/HomeTry";
import { InstallCommand } from "../components/InstallCommand";
import { SiteFooter } from "../components/SiteFooter";
import { docs } from "../lib/docs";
import { DESCRIPTION, SITE_NAME, SITE_URL } from "../lib/site";

export default function HomePage() {
  // The topics of the guide, as a list (titles and first lines come from README.md)
  const topics = docs.nav.find((g) => g.id === "guide")?.items.filter((i) => i.slug !== "guide/introduction") ?? [];
  const ld = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: SITE_NAME,
    description: DESCRIPTION,
    programmingLanguage: "TypeScript",
    runtimePlatform: "React",
    ...(SITE_URL ? { url: SITE_URL } : {}),
  };
  return (
    <>
      <main className="home" id="main">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
        <section className="hero">
          <h1>A React data grid that edits like a spreadsheet</h1>
          <p>
            Sorting, filters, editing, selection, copy and paste, fill, charts, animations and export to CSV, Excel, JSON and PDF. Every feature is off until you switch it on, so a bare grid stays a plain table.
          </p>
          <div className="hero-actions">
            <InstallCommand />
            <Link className="btn" href="/docs/quick-start/">
              Quick start
            </Link>
            <Link className="btn secondary" href="/demos/">
              All demos
            </Link>
          </div>
        </section>

        <HomeTry />

        <section className="home-section">
          <h2>What is in the guide</h2>
          <p>Each topic has its own page, with code you can copy and a demo that runs.</p>
          <ul className="topic-list">
            {topics.map((t) => (
              <li key={t.href}>
                <Link href={t.href}>{t.title}</Link>
                <span>{docs.pages[t.slug]?.description}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
