# react-gridix documentation site

A separate Next.js project (App Router, static export). It is **not** part of the library: it installs `react-gridix` **from npmjs**
like any app would, and shows its guide, the full reference, the API reference and every demo running live.

```
react-gridix-docs/
├─ source/                 a copy of the library's texts and demos (DOCUMENTATION.md, README.md, demo/)
├─ scripts/                the generators (pages, API reference, demos, search index)
├─ src/                    the site: pages, components, styles
└─ package.json            depends on "react-gridix": "latest" (from npmjs)
```

## Run it

```bash
npm install        # installs Next.js, React and react-gridix from npmjs
npm run dev        # http://localhost:3000
```

Build the static site:

```bash
npm run build      # writes the finished site to out/
npm run preview    # serves out/ on a local port, to look at it before you upload it
```

`out/` is plain HTML, CSS and JavaScript: upload it to Vercel, Netlify, GitHub Pages, S3 or any web server.

## Where the content comes from

| Part of the site | Comes from |
| --- | --- |
| The live demos and the grid on the home page | the **react-gridix package in `node_modules`** (the real, published one) |
| The API reference (every prop, type and comment) | the type files of that package (`node_modules/react-gridix/dist/index.d.ts`) |
| The guide and the reference pages | `source/DOCUMENTATION.md` and `source/README.md` |
| The source shown next to each demo | `source/demo/` |

So the demos always run the version you installed, and the texts are the copies in `source/`.

### Updating the docs after you change the library

1. Publish the new version of react-gridix to npm, then in this folder: `npm update react-gridix` (or `npm install react-gridix@latest`).
2. Refresh the texts and demos from your checkout of the library:

   ```bash
   npm run pull -- ../react-gridix       # the folder that holds DOCUMENTATION.md, README.md and demo/
   ```

3. `npm run build`.

The demos in `source/demo/` use the features of the library checkout they were copied from. If the installed package is older than that
checkout, a demo may use a prop the package does not have yet, so publish first, then pull.

## Settings (environment variables)

| Variable | What it does | Example |
| --- | --- | --- |
| `DOCS_BASE_PATH` | The folder the site is served from, when it is not the root of a domain. Needed for GitHub Pages project sites. | `/react-gridix` |
| `NEXT_PUBLIC_SITE_URL` | The public address. Used for the sitemap, canonical links and social cards. Set it for the real deployment. | `https://example.com` |
| `NEXT_PUBLIC_REPO_URL` | The repository. Turns on the "Edit this text" and "Source" links. | `https://github.com/you/react-gridix` |

```bash
# GitHub Pages example (macOS / Linux)
DOCS_BASE_PATH=/react-gridix NEXT_PUBLIC_SITE_URL=https://you.github.io NEXT_PUBLIC_REPO_URL=https://github.com/you/react-gridix npm run build
```

## What is where

| Path | What it is |
| --- | --- |
| `content.config.mjs` | How the Markdown is cut into pages, which demos go on which page, which headings are left out. |
| `scripts/build-content.mjs` | `source/*.md` → `.generated/docs.json` and the search index. |
| `scripts/build-api.mjs` | the package's `index.d.ts` → `.generated/api.json` (one entry per exported name, with every property and its comment). |
| `scripts/sync-demos.mjs` | `source/demo` → `src/demos/` and the list of demos. |
| `scripts/pull-source.mjs` | `npm run pull`: refreshes `source/` from a checkout of the library. |
| `src/app/` | The pages: home, `docs/`, `api/`, `demos/`, sitemap, robots. |
| `src/components/` | Header, sidebar, search, live demo panel, API view, the home page grid. |
| `src/app/globals.css` | The whole design, as CSS variables (light and dark). |

`.generated/`, `src/demos/` and `public/search-index.json` are created by `npm run content` (it runs before `dev` and `build`) and are not kept in git.

## Adding the Vue version later

The header already has the React / Vue switch; Vue is shown as "coming soon". When `vue-gridix` exists:

1. In `src/lib/frameworks.ts` set `enabled: true` for Vue (and check `pkg` and `install`).
2. In `source/DOCUMENTATION.md` and `source/README.md`, put a ```` ```vue ```` block after the ```` ```tsx ```` block of every example that differs.
   Blocks marked `tsx`, `jsx`, `ts` belong to React and `vue` blocks to Vue; the switch shows one set and hides the other, and the choice is remembered (also `?framework=vue` in the address).
3. For live Vue demos, add a loader to `LiveDemo.tsx` (the demos are mounted with `createApp`), or show the Vue demos as source only.

## Search

Press `/` or `Ctrl+K` (`⌘K` on a Mac). The index covers the pages, every API name and property, and the demos. It is one JSON file searched in the browser, so it works on any static host.

## Checks

```bash
npm run typecheck   # tsc over the site
```

## Styling (Tailwind)

The site is styled with Tailwind CSS v3 (`tailwind.config.js`, `postcss.config.js`, the `@tailwind` lines in `src/app/globals.css`).

- Colours are Tailwind colours that point at the CSS variables of `globals.css` (`text-ink`, `bg-surface`, `border-rule`, `text-magenta`, `bg-magenta-solid`, …), so one class works in the light and the dark theme.
- `dark:` follows the site's switch (`<html data-theme="dark">`) and, when nothing was chosen, the system setting.
- All headings use `--heading`: magenta `#cc0066` in the light theme, `#ff4da0` in the dark one (contrast on black).
- Preflight (Tailwind's reset) is off so the grids of the live demos are not restyled.
- New components should use utilities; the long generated text (`.prose`, API tables, code blocks) keeps its rules in `globals.css`.
