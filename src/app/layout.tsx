// The root layout: fonts, the colour theme before first paint, the header and the search box on every page.
import type { Metadata, Viewport } from "next";
import "react-gridix/style.css"; // the library's own styles (zero specificity), needed by the live demos
import "../demos/demo.css"; // the demos' own classes (prefixed `demo-`)
import "./globals.css";
import { SiteHeader } from "../components/SiteHeader";
import { SearchDialog } from "../components/SearchDialog";
import { CodeEnhancer } from "../components/CodeEnhancer";
import { DESCRIPTION, SITE_NAME, SITE_URL, TAGLINE } from "../lib/site";
import { FRAMEWORKS } from "../lib/frameworks";

export const metadata: Metadata = {
  metadataBase: SITE_URL ? new URL(SITE_URL) : undefined,
  title: { default: `${SITE_NAME}: ${TAGLINE}`, template: `%s · ${SITE_NAME}` },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: ["react", "data grid", "datagrid", "table", "spreadsheet", "charts", "typescript", "csv export", "pdf export"],
  openGraph: { type: "website", siteName: SITE_NAME, title: `${SITE_NAME}: ${TAGLINE}`, description: DESCRIPTION },
  twitter: { card: "summary", title: `${SITE_NAME}: ${TAGLINE}`, description: DESCRIPTION },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5f5" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

// Runs before the first paint: applies the stored theme and framework, so the page never flashes the wrong ones.
// (Written as a plain string: it must not wait for React.)
const enabled = JSON.stringify(FRAMEWORKS.filter((f) => f.enabled).map((f) => f.id));
const initScript = `(function(){try{var d=document.documentElement,t=localStorage.getItem("rg-docs-theme");if(t==="dark"||t==="light")d.dataset.theme=t;var f=new URLSearchParams(location.search).get("framework")||localStorage.getItem("rg-docs-framework");if(f&&${enabled}.indexOf(f)>-1)d.dataset.framework=f;}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-framework="react" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,650;12..96,800&family=JetBrains+Mono:wght@400;600&family=Public+Sans:ital,wght@0,400;0,600;1,400&display=swap"
        />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to the content
        </a>
        <SiteHeader />
        {children}
        <SearchDialog />
        <CodeEnhancer />
      </body>
    </html>
  );
}
