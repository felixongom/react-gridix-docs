import type { MetadataRoute } from "next";
import { SITE_URL } from "../lib/site";
import { api, demos, docs } from "../lib/docs";

export const dynamic = "force-static"; // required by `output: "export"`

// Every page of the site. Without NEXT_PUBLIC_SITE_URL the addresses are relative, which crawlers ignore,
// so set it for the real deployment (see website/README.md).
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/docs/", "/api/", "/demos/", ...docs.order.map((s) => docs.pages[s].href), ...api.names.map((n) => `/api/${n}/`), ...demos.map((d) => `/demos/${d.id}/`)];
  return [...new Set(paths)].map((p) => ({ url: `${SITE_URL}${p}` }));
}
