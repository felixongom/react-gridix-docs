import Link from "next/link";
import { REPO_URL, SITE_NAME } from "../lib/site";
import { docs } from "../lib/docs";

// Styled with Tailwind utilities: a top rule, faint centred text (colours follow the light / dark theme by themselves)
export function SiteFooter() {
  return (
    <footer className="border-t border-rule px-6 pb-12 pt-8 text-center text-sm text-ink-faint">
      <p className="m-0">
        {SITE_NAME} {docs.version} · <Link href="/docs/">Docs</Link> · <Link href="/api/">API</Link> · <Link href="/demos/">Demos</Link>
        {REPO_URL && (
          <>
            {" "}
            ·{" "}
            <a href={REPO_URL} target="_blank" rel="noreferrer">
              Source
            </a>
          </>
        )}
      </p>
    </footer>
  );
}
