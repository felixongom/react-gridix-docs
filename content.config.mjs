// What the documentation site is made of, and how.
// The text itself is never copied by hand: `npm run content` reads ../DOCUMENTATION.md and ../README.md every time,
// so the site cannot drift from the files in the repository. This file only says how to cut them into pages.

/** Headings that must never appear on the site (the publishing guide was removed on purpose and stays removed). */
export const excludeHeadings = [/publishing to npm/i, /^publishing\b/i];

/** The names and addresses used by the pages. */
export const site = {
  name: "react-gridix",
  tagline: "A React data grid that edits like a spreadsheet",
  description:
    "react-gridix is a React DataGrid with editing, sorting, filters, selection, copy and paste, charts, row and column animations, and export to CSV, Excel, JSON and PDF. Everything is off until you switch it on.",
};

/**
 * Live demos shown on a documentation page. The first rule that matches a page's title decides (a page can list several).
 * The ids are the demo ids of demo/main.tsx.
 */
export const demoRules = [
  // Reference: DOCUMENTATION.md
  { match: /^Quick start/, demos: ["basic"] },
  { match: /^Theming/, demos: ["themes"] },
  { match: /^Checkbox/, demos: ["checkboxes"] },
  { match: /^6\.4 /, demos: ["basic"] },
  { match: /^6\.5 /, demos: ["basic"] },
  { match: /^6\.6 /, demos: ["dates"] },
  { match: /^6\.7 /, demos: ["pagination"] },
  { match: /^6\.75 /, demos: ["pagination"] },
  { match: /^6\.76 /, demos: ["editing"] },
  { match: /^6\.9 /, demos: ["editing", "marks"] },
  { match: /^6\.10 /, demos: ["custom"] },
  { match: /^6\.11 /, demos: ["styling"] },
  { match: /^6\.12 /, demos: ["nested"] },
  { match: /^6\.13 /, demos: ["selection"] },
  { match: /^6\.15 /, demos: ["server"] },
  { match: /^6\.17 /, demos: ["columns"] },
  { match: /^6\.19 /, demos: ["features"] },
  { match: /^6\.20 /, demos: ["large"] },
  { match: /^6\.2[4-6] /, demos: ["features"] },
  { match: /^6\.3[3-8] /, demos: ["features"] },
  { match: /^6\.4[12] /, demos: ["editing", "marks"] },
  { match: /^6\.43 /, demos: ["columns", "groups"] },
  { match: /^6\.4[4-8] /, demos: ["groups"] },
  { match: /^6\.49 /, demos: ["sheet"] },
  { match: /^6\.5[0-8] /, demos: ["sheet"] },
  { match: /^6\.6[01] /, demos: ["sheet"] },
  { match: /^6\.6[2-9] /, demos: ["headers"] },
  { match: /^6\.7[01] /, demos: ["sheet"] },
  { match: /^6\.72 /, demos: ["features", "checkboxes"] },
  { match: /^6\.73 /, demos: ["charts"] },
  { match: /^6\.74 /, demos: ["headers", "sheet"] },
  // Guide: README.md
  { match: /^Columns, headers and tooltips/, demos: ["headers"] },
  { match: /^Charts/, demos: ["charts"] },
  { match: /^Spreadsheet tools/, demos: ["sheet"] },
  { match: /^Row selection/, demos: ["selection"] },
  { match: /^Server-side mode/, demos: ["server"] },
  { match: /^Date columns/, demos: ["dates"] },
  { match: /^Row numbers/, demos: ["pagination"] },
  { match: /^Row animations/, demos: ["features"] },
  { match: /^Filter comparisons/, demos: ["features"] },
  { match: /^Sort indicator/, demos: ["features"] },
  { match: /^Custom empty state/, demos: ["features"] },
  { match: /^Resize, pin, hide, keyboard/, demos: ["columns"] },
  { match: /^Export: /, demos: ["features"] },
  { match: /^Virtualization/, demos: ["large"] },
  { match: /^Themes/, demos: ["themes"] },
  { match: /^Editing, nested fields/, demos: ["editing", "nested", "custom", "checkboxes"] },
  { match: /^Styling/, demos: ["styling"] },
];

/** The frameworks the documentation can show. Vue is listed so the switch exists; turn it on when the Vue package ships. */
export const frameworks = [
  { id: "react", label: "React", enabled: true, pkg: "react-gridix", install: "npm install react-gridix" },
  { id: "vue", label: "Vue", enabled: false, pkg: "vue-gridix", install: "npm install vue-gridix" },
];
