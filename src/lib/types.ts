// The shapes of the data the generators write to .generated/ (see scripts/build-content.mjs, build-api.mjs, sync-demos.mjs).

export interface Heading {
  id: string;
  text: string;
  /** 2 or 3 (the page title is level 1). */
  level: number;
}

export interface DocPageData {
  slug: string;
  /** Address inside the site, with a trailing slash: `/docs/datagrid/sorting/`. */
  href: string;
  title: string;
  /** Id of the page's own heading in the Markdown file (links like #67-pagination point at it). */
  titleId: string;
  description: string;
  group: string;
  /** The file the text comes from: "DOCUMENTATION.md" or "README.md". */
  source: string;
  kind: "doc" | "readme" | "vue";
  /** Which framework the page is about. */
  framework: "react" | "vue";
  parent?: string;
  headings: Heading[];
  /** Ids of the demos shown on the page. */
  demos: string[];
  html: string;
  prev: string | null;
  next: string | null;
  /** The parts of the DataGrid reference (only on its landing page). */
  children?: { slug: string; title: string; description: string }[];
}

export interface NavItem {
  title: string;
  href: string;
  slug: string;
  children?: NavItem[];
}
export interface NavGroup {
  id: string;
  title: string;
  /** Shown only when this framework is selected (no value: always). */
  framework?: "react" | "vue";
  items: NavItem[];
}

export interface DocsData {
  version: string;
  introHtml: string;
  nav: NavGroup[];
  order: string[];
  pages: Record<string, DocPageData>;
}

export interface ApiMember {
  name: string;
  optional: boolean;
  readonly: boolean;
  type: string;
  description: string;
  html: string;
  examples: string[];
  default?: string;
  deprecated?: string;
}

export interface ApiItem {
  name: string;
  kind: "component" | "interface" | "type" | "constant";
  group: string;
  file: string;
  line: number;
  summary: string;
  html: string;
  examples: string[];
  default?: string;
  deprecated?: string;
  generics: string[];
  extends?: string[];
  members: ApiMember[];
  /** Type aliases and constants: the declaration, highlighted. */
  declHtml?: string;
  /** Components: the type of their props. */
  propsType?: string;
}

export interface ApiData {
  items: ApiItem[];
  groups: { title: string; names: string[] }[];
  names: string[];
}

export interface DemoData {
  id: string;
  label: string;
  title: string;
  blurb: string;
  component: string;
  file: string;
  lines: number;
  sourceHtml: string;
}

/** One line of the search index (public/search-index.json). */
export interface SearchEntry {
  /** "doc", "api" or "demo". */
  k: "doc" | "api" | "demo";
  /** Title. */
  t: string;
  /** Heading or group. */
  h: string;
  /** Address inside the site. */
  u: string;
  /** The text under it. */
  x: string;
}
