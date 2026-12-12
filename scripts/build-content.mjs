// Cuts source/DOCUMENTATION.md and source/README.md into the pages of the site, and builds the search index.
//
//   .generated/docs.json        the pages (html, headings, demos), the navigation and the order of the pages
//   public/search-index.json    what the search box looks through (pages, API entries and demos)
//
// Nothing is written by hand: edit DOCUMENTATION.md or README.md (or a comment in the TypeScript types) and run this again.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createMarkdown, slugifyHeading, slugifyPage, stripMd, htmlToText } from "./lib/markdown.mjs";
import { demoRules, excludeHeadings } from "../content.config.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, "..");
// The texts are copies of the library's DOCUMENTATION.md and README.md (see `npm run pull`), kept in source/
const repo = path.join(site, "source");
const pkgJson = path.join(site, "node_modules", "react-gridix", "package.json");
const genDir = path.join(site, ".generated");
fs.mkdirSync(genDir, { recursive: true });
fs.mkdirSync(path.join(site, "public"), { recursive: true });

// Links written into the pages (the ones inside the HTML) need the base path of the site spelled out
const BASE = process.env.DOCS_BASE_PATH || "";
const REPO_URL = (process.env.NEXT_PUBLIC_REPO_URL || "").replace(/\/$/, "");

/* ------------------------------ reading the files ------------------------------ */

/** The tokens of a Markdown file, with every heading given its GitHub-style id (made unique like GitHub does). */
function lexFile(file) {
  const src = fs.readFileSync(path.join(repo, file), "utf8");
  const { lex } = createMarkdown();
  const tokens = lex(src);
  const seen = new Map();
  for (const t of tokens) {
    if (t.type !== "heading") continue;
    const base = slugifyHeading(t.text);
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    t.id = n === 0 ? base : `${base}-${n}`;
  }
  return tokens;
}

const isExcluded = (text) => excludeHeadings.some((re) => re.test(stripMd(text)));

/** Removes the parts of a page that sit under an excluded heading (down to the next heading of the same or a higher level). */
function dropExcluded(tokens) {
  const out = [];
  let skipDepth = 0;
  for (const t of tokens) {
    if (t.type === "heading") {
      if (skipDepth && t.depth <= skipDepth) skipDepth = 0;
      if (!skipDepth && isExcluded(t.text)) {
        skipDepth = t.depth;
        continue;
      }
    }
    if (!skipDepth) out.push(t);
  }
  return out;
}

/**
 * Splits a file into an introduction (before the first `##`) and sections (`##`). In a section, `splitChildren` says whether
 * its `###` parts become sections of their own (DOCUMENTATION.md section 6 has 74 of them).
 */
function split(tokens, splitChildren = () => false) {
  const intro = [];
  const sections = [];
  let top = null;
  let child = null;
  for (const t of tokens) {
    if (t.type === "heading" && t.depth === 1) continue; // the file's own title
    if (t.type === "heading" && t.depth === 2) {
      top = { title: stripMd(t.text), id: t.id, heading: t, tokens: [], children: [] };
      sections.push(top);
      child = null;
      continue;
    }
    if (top && t.type === "heading" && t.depth === 3 && splitChildren(top.title)) {
      child = { title: stripMd(t.text), id: t.id, heading: t, tokens: [] };
      top.children.push(child);
      continue;
    }
    (child ?? top ?? { tokens: intro }).tokens.push(t);
  }
  return { intro, sections };
}

/* ------------------------------ page addresses ------------------------------ */

const pages = {}; // slug -> page
const order = []; // slugs in reading order
const anchors = { doc: {}, readme: {}, vue: {} }; // heading id -> slug of the page that holds it
const usedSlugs = new Set();

/** A unique slug: the wanted one, with the section number added when it is already taken. */
function uniqueSlug(wanted, number) {
  let slug = wanted;
  if (usedSlugs.has(slug)) slug = `${wanted}-${number ?? usedSlugs.size}`;
  while (usedSlugs.has(slug)) slug += "-x";
  usedSlugs.add(slug);
  return slug;
}
const withoutNumber = (title) => title.replace(/^\d+(\.\d+)*\.?\s+/, "");

/* ------------------------------ links inside the pages ------------------------------ */

/** Where a link of the Markdown goes on the site. `kind` says which file the link was written in. */
function resolver(kind) {
  return (href) => {
    if (!href) return { href: null };
    if (/^https?:\/\//i.test(href) || href.startsWith("mailto:")) return { href, external: !href.startsWith("mailto:") };
    const hash = href.indexOf("#");
    const file = hash === -1 ? href : href.slice(0, hash);
    const id = hash === -1 ? "" : href.slice(hash + 1);
    const target = /DOCUMENTATION\.md$/.test(file) ? "doc" : /README\.md$/.test(file) ? "readme" : file === "" ? kind : null;
    if (target) {
      const slug = id ? anchors[target][id] : target === "doc" ? "" : target === "vue" ? "vue/introduction" : "guide/introduction";
      if (id && !slug) return { href: `#${id}` };
      const page = slug ? `${BASE}/docs/${slug}/` : `${BASE}/docs/`;
      return { href: id ? `${page}#${id}` : page };
    }
    // A file of the repository: link to it when the repository address is known, else show the text only
    return REPO_URL ? { href: `${REPO_URL}/blob/main/${file.replace(/^\.\//, "")}`, external: true } : { href: null };
  };
}
const mdDoc = createMarkdown({ resolveHref: resolver("doc") });
const mdReadme = createMarkdown({ resolveHref: resolver("readme") });
// The Vue guide: every code block shows (the Vue pages are only listed when Vue is selected, so no block is hidden by the framework switch)
const mdVue = createMarkdown({ resolveHref: resolver("vue"), tagFramework: false });

/* ------------------------------ building the pages ------------------------------ */

const firstSentence = (tokens) => {
  const p = tokens.find((t) => t.type === "paragraph");
  if (!p) return "";
  const text = stripMd(p.text).replace(/\s+/g, " ");
  return text.length <= 170 ? text : text.slice(0, 170).replace(/\s+\S*$/, "") + "…";
};

const demosFor = (title) => demoRules.find((r) => r.match.test(title))?.demos ?? [];

/** Registers a page: its address, headings and anchors (the html is made later, when all anchors are known). */
function addPage({ slug, title, group, kind, file, heading, tokens, pageDepth, parent, nav }) {
  const shifted = tokens.map((t) => (t.type === "heading" ? { ...t, depth: Math.max(2, t.depth - pageDepth + 1) } : t));
  const headings = shifted.filter((t) => t.type === "heading" && t.depth <= 3).map((t) => ({ id: t.id, text: stripMd(t.text), level: t.depth }));
  const map = anchors[kind];
  if (heading) map[heading.id] = slug;
  for (const t of tokens) if (t.type === "heading") map[t.id] = slug;
  pages[slug] = {
    slug,
    href: `/docs/${slug}/`,
    title,
    titleId: heading?.id ?? "top",
    description: firstSentence(tokens),
    group,
    source: file,
    kind,
    parent,
    headings,
    framework: kind === "vue" ? "vue" : "react",
    // Live demos run react-gridix, so the Vue pages have none
    demos: kind === "vue" ? [] : demosFor(title),
    _tokens: shifted,
    html: "",
  };
  order.push(slug);
  return pages[slug];
}

const nav = []; // [{ id, title, items: [{ title, href, slug, children? }] }]
const navGroup = (id, title, framework) => {
  const g = { id, title, framework, items: [] };
  nav.push(g);
  return g;
};
const gStart = navGroup("start", "Getting started", "react");
const gGuide = navGroup("guide", "Guide", "react");
const gRef = navGroup("reference", "Reference", "react");
const gMore = navGroup("more", "More", "react");
const gVue = navGroup("vue", "Vue guide (vue-gridix)", "vue");

// ---- DOCUMENTATION.md ----
const docTokens = dropExcluded(lexFile("DOCUMENTATION.md"));
const doc = split(docTokens, (title) => /^6\.\s/.test(title));

// The introduction (the table of contents is left out: the site has a sidebar)
let intro = doc.intro;
const contentsAt = intro.findIndex((t) => t.type === "paragraph" && /^\*\*Contents\*\*$/.test(t.text.trim()));
if (contentsAt !== -1) {
  const hrAt = intro.findIndex((t, i) => i > contentsAt && t.type === "hr");
  intro = [...intro.slice(0, contentsAt), ...intro.slice(hrAt === -1 ? intro.length : hrAt + 1)];
}

for (const s of doc.sections) {
  const n = Number((/^(\d+)\./.exec(s.title) || [])[1]);
  const title = withoutNumber(s.title);
  const group = n <= 3 ? gStart : n <= 5 ? gRef : n === 6 ? gRef : gMore;
  const slug = uniqueSlug(slugifyPage(title), n);
  if (n === 6) {
    // The landing page of the DataGrid reference; its parts are pages of their own
    const landing = addPage({ slug, title, group: group.id, kind: "doc", file: "DOCUMENTATION.md", heading: s.heading, tokens: s.tokens, pageDepth: 2 });
    landing.description = "Props, column definitions, editing, selection, export, charts and everything else the DataGrid does, one topic per page.";
    landing.children = [];
    const item = { title, href: landing.href, slug, children: [] };
    for (const c of s.children) {
      // The address of a part: its title, with the section number added when two parts have the same title ("6.21 Accessibility", "6.59 Accessibility")
      let part = slugifyPage(withoutNumber(c.title));
      if (usedSlugs.has(`${slug}/${part}`)) part += `-${c.title.split(" ")[0].replace(/\./g, "-")}`;
      const cslug = `${slug}/${part}`;
      usedSlugs.add(cslug);
      const page = addPage({ slug: cslug, title: c.title, group: group.id, kind: "doc", file: "DOCUMENTATION.md", heading: c.heading, tokens: c.tokens, pageDepth: 3, parent: slug });
      landing.children.push({ slug: cslug, title: c.title, description: page.description });
      item.children.push({ title: c.title, href: page.href, slug: cslug });
    }
    group.items.push(item);
  } else {
    addPage({ slug, title, group: group.id, kind: "doc", file: "DOCUMENTATION.md", heading: s.heading, tokens: s.tokens, pageDepth: 2 });
    group.items.push({ title, href: `/docs/${slug}/`, slug });
  }
}

// ---- README.md (the guide) ----
const readme = split(dropExcluded(lexFile("README.md")));
{
  const slug = "guide/introduction";
  usedSlugs.add(slug);
  addPage({ slug, title: "Introduction", group: "guide", kind: "readme", file: "README.md", heading: null, tokens: readme.intro, pageDepth: 1 });
  gGuide.items.push({ title: "Introduction", href: `/docs/${slug}/`, slug });
  for (const s of readme.sections) {
    const slug2 = `guide/${slugifyPage(s.title)}`;
    if (usedSlugs.has(slug2)) throw new Error(`[docs] two README sections give the same address: ${slug2}`);
    usedSlugs.add(slug2);
    addPage({ slug: slug2, title: s.title, group: "guide", kind: "readme", file: "README.md", heading: s.heading, tokens: s.tokens, pageDepth: 2 });
    gGuide.items.push({ title: s.title, href: `/docs/${slug2}/`, slug: slug2 });
  }
}

// ---- VUE.md (the Vue guide, one page per `##` section) ----
const vueFile = path.join(repo, "VUE.md");
if (fs.existsSync(vueFile)) {
  const vue = split(dropExcluded(lexFile("VUE.md")));
  usedSlugs.add("vue/introduction");
  addPage({ slug: "vue/introduction", title: "Introduction", group: "vue", kind: "vue", file: "VUE.md", heading: null, tokens: vue.intro, pageDepth: 1 });
  gVue.items.push({ title: "Introduction", href: "/docs/vue/introduction/", slug: "vue/introduction" });
  for (const s of vue.sections) {
    const slug3 = `vue/${slugifyPage(s.title)}`;
    if (usedSlugs.has(slug3)) throw new Error(`[docs] two VUE.md sections give the same address: ${slug3}`);
    usedSlugs.add(slug3);
    addPage({ slug: slug3, title: s.title, group: "vue", kind: "vue", file: "VUE.md", heading: s.heading, tokens: s.tokens, pageDepth: 2 });
    gVue.items.push({ title: s.title, href: `/docs/${slug3}/`, slug: slug3 });
  }
} else {
  // No Vue guide: drop its (empty) group
  nav.splice(nav.indexOf(gVue), 1);
}

// The order of reading follows the sidebar (guide pages after the getting-started pages). React and Vue are read separately.
const orderOf = (fw) => nav.filter((g) => g.framework === fw).flatMap((g) => g.items.flatMap((i) => [i.slug, ...(i.children ?? []).map((c) => c.slug)]));
const reactOrder = orderOf("react");
const vueOrder = orderOf("vue");
order.length = 0;
order.push(...reactOrder, ...vueOrder);

// ---- the html of every page (now that every anchor is known) ----
for (const p of Object.values(pages)) {
  const md = p.kind === "vue" ? mdVue : p.kind === "readme" ? mdReadme : mdDoc;
  p.html = md.render(p._tokens);
  delete p._tokens;
}
// The introduction of DOCUMENTATION.md is the text of the /docs landing page
const introHtml = mdDoc.render(intro);

// previous and next page
for (const list of [reactOrder, vueOrder]) {
  list.forEach((slug, i) => {
    pages[slug].prev = i > 0 ? list[i - 1] : null;
    pages[slug].next = i < list.length - 1 ? list[i + 1] : null;
  });
}

const docsJson = {
  // The version shown in the footer is the one of the package installed from npm
  version: fs.existsSync(pkgJson) ? JSON.parse(fs.readFileSync(pkgJson, "utf8")).version : "",
  introHtml,
  nav,
  order,
  pages,
};
fs.writeFileSync(path.join(genDir, "docs.json"), JSON.stringify(docsJson));

/* ------------------------------ the search index ------------------------------ */

const cap = (s, n) => (s.length > n ? s.slice(0, n) : s);
const entries = [];

// Pages: one entry per heading, with the text under it
for (const p of Object.values(pages)) {
  // Cut the html at its headings: <h2 id="x">…</h2>, <h3 id="y">…</h3>
  const re = /<h([23]) id="([^"]+)">([\s\S]*?)<a class="anchor"/g;
  const marks = [];
  let m;
  while ((m = re.exec(p.html))) marks.push({ at: m.index, id: m[2], text: htmlToText(m[3]) });
  const slice = (from, to) => htmlToText(p.html.slice(from, to));
  const label = p.framework === "vue" ? `Vue: ${p.title}` : p.title;
  entries.push({ k: "doc", t: label, h: "", u: p.href, x: cap(slice(0, marks[0]?.at ?? p.html.length), 700) });
  marks.forEach((mk, i) => entries.push({ k: "doc", t: label, h: mk.text, u: `${p.href}#${mk.id}`, x: cap(slice(mk.at, marks[i + 1]?.at ?? p.html.length), 700) }));
}

// API reference entries (read from api.json when it exists)
const apiFile = path.join(genDir, "api.json");
if (fs.existsSync(apiFile)) {
  const api = JSON.parse(fs.readFileSync(apiFile, "utf8"));
  for (const it of api.items) {
    entries.push({ k: "api", t: it.name, h: it.group, u: `/api/${it.name}/`, x: cap(it.summary, 300) });
    for (const mem of it.members) entries.push({ k: "api", t: `${it.name}.${mem.name}`, h: it.name, u: `/api/${it.name}/#${mem.name}`, x: cap(htmlToText(mem.html), 300) });
  }
}
// Demos
const demosFile = path.join(genDir, "demos.json");
if (fs.existsSync(demosFile)) {
  for (const d of JSON.parse(fs.readFileSync(demosFile, "utf8"))) entries.push({ k: "demo", t: d.title, h: "Demo", u: `/demos/${d.id}/`, x: d.blurb });
}
fs.writeFileSync(path.join(site, "public", "search-index.json"), JSON.stringify(entries));

const count = Object.keys(pages).length;
console.log(`[docs] ${count} pages, ${entries.length} search entries (${(fs.statSync(path.join(site, "public", "search-index.json")).size / 1024).toFixed(0)} KB)`);
