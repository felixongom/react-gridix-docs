// Names and addresses of the site. The environment values are set in next.config.mjs.
export const SITE_NAME = "react-gridix";
export const TAGLINE = "A data grid for React that edits like a spreadsheet";
export const DESCRIPTION =
  "react-gridix is a React DataGrid with editing, sorting, filters, selection, copy and paste, charts, row and column animations, and export to CSV, Excel, JSON and PDF. Everything is off until you switch it on.";

/** Where the site is served from, when not the root of a domain (GitHub Pages): "/react-gridix". Empty otherwise. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
/** The public address of the site (for the sitemap and social cards). Optional. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");
/** The repository, for "Edit this page" and source links. Optional. */
export const REPO_URL = (process.env.NEXT_PUBLIC_REPO_URL ?? "").replace(/\/$/, "");

/** A link to a file of the repository, or null when the repository address is not set. */
export const repoFile = (file: string, line?: number): string | null => (REPO_URL ? `${REPO_URL}/blob/main/${file}${line ? `#L${line}` : ""}` : null);

/** The `alternates` of a page's metadata. Only set when the public address is known: a relative canonical link would be wrong. */
export const canonical = (path: string): { canonical: string } | undefined => (SITE_URL ? { canonical: `${SITE_URL}${BASE_PATH}${path}` } : undefined);
