/** @type {import('tailwindcss').Config} */
// Tailwind for the documentation site.
//  - Every colour points at a CSS variable of globals.css, so one class works in the light AND the dark theme (the variables flip).
//  - `dark:` follows the site's own switch: <html data-theme="dark">, or the system setting when no choice was made.
//  - Preflight (Tailwind's reset) is OFF: the library's grids and the live demos must not be restyled by it.
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  corePlugins: { preflight: false },
  darkMode: [
    "variant",
    [
      '@media (prefers-color-scheme: dark) { &:where(:root:not([data-theme="light"]), :root:not([data-theme="light"]) *) }',
      '&:where([data-theme="dark"], [data-theme="dark"] *)',
    ],
  ],
  theme: {
    extend: {
      colors: {
        paper: { DEFAULT: "var(--paper)", sunk: "var(--paper-sunk)" },
        surface: "var(--surface)",
        ink: { DEFAULT: "var(--ink)", soft: "var(--ink-soft)", faint: "var(--ink-faint)" },
        rule: { DEFAULT: "var(--rule)", strong: "var(--rule-strong)" },
        // magenta: headings, links, the focus ring
        magenta: { DEFAULT: "var(--accent)", strong: "var(--accent-strong)", wash: "var(--accent-wash)", solid: "var(--accent-solid)" },
        // green: where you are, search matches
        green: { DEFAULT: "var(--accent-2)", strong: "var(--accent-2-strong)", wash: "var(--accent-2-wash)" },
        heading: "var(--heading)",
      },
      fontFamily: {
        display: "var(--font-display)",
        body: "var(--font-body)",
        mono: "var(--font-mono)",
      },
    },
  },
  plugins: [],
};
