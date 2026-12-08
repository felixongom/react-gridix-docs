// Next.js configuration for the react-gridix documentation site.
//
// The site is exported as plain static files (`npm run build` writes them to `out/`), so it can be hosted anywhere:
// Vercel, Netlify, GitHub Pages, an S3 bucket, or any web server.

// Set DOCS_BASE_PATH when the site is not served from the root of its domain (GitHub Pages: "/react-gridix").
const basePath = process.env.DOCS_BASE_PATH || "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // The static export is made by `next build`. In `next dev` it is left off: with "output: export" the dev server checks every address
  // against generateStaticParams() and can wrongly report "missing exported function generateStaticParams()" when you click a link.
  // The pages themselves are the same in both modes.
  output: process.env.NODE_ENV === "production" ? "export" : undefined,
  trailingSlash: true, // /docs/overview/index.html works on every static host
  basePath: basePath || undefined,
  images: { unoptimized: true },
  reactStrictMode: true,
  // The values the browser code needs (the base path for fetching the search index, the repository link for "Edit this page")
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || "",
    NEXT_PUBLIC_REPO_URL: process.env.NEXT_PUBLIC_REPO_URL || "",
  },
};

export default nextConfig;
