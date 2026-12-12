// Markdown to HTML for the documentation site: GitHub-style heading ids, highlighted code with a copy button,
// tables that can scroll sideways, and links that point at the pages of the site.
import { Marked } from "marked";
import hljs from "highlight.js/lib/core";
import bash from "highlight.js/lib/languages/bash";
import css from "highlight.js/lib/languages/css";
import diff from "highlight.js/lib/languages/diff";
import javascript from "highlight.js/lib/languages/javascript";
import json from "highlight.js/lib/languages/json";
import typescript from "highlight.js/lib/languages/typescript";
import xml from "highlight.js/lib/languages/xml";

hljs.registerLanguage("bash", bash);
hljs.registerLanguage("css", css);
hljs.registerLanguage("diff", diff);
hljs.registerLanguage("javascript", javascript);
hljs.registerLanguage("json", json);
hljs.registerLanguage("typescript", typescript);
hljs.registerLanguage("xml", xml);
// Names used in the fences of the documentation
hljs.registerAliases(["tsx", "jsx", "ts", "js", "mjs"], { languageName: "typescript" });
hljs.registerAliases(["html", "vue", "svg"], { languageName: "xml" });
hljs.registerAliases(["sh", "shell", "zsh", "console", "powershell"], { languageName: "bash" });

export const escapeHtml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Highlights `code` as `lang` (plain escaped text when the language is not known). */
export function highlight(code, lang) {
  const name = (lang || "").toLowerCase();
  if (name && hljs.getLanguage(name)) return hljs.highlight(code, { language: name, ignoreIllegals: true }).value;
  return escapeHtml(code);
}

/**
 * Which framework a code block belongs to. `tsx` / `jsx` blocks are React, `vue` blocks are Vue, everything else
 * (bash, css, json ...) is shared. The page hides the blocks of the framework that is not selected (see globals.css).
 */
export const frameworkOf = (lang) => {
  const l = (lang || "").toLowerCase();
  if (l === "tsx" || l === "jsx") return "react";
  if (l === "vue") return "vue";
  return null;
};

/** Removes the Markdown marks from a heading, so "6.2 `rows` and [links](x)" becomes "6.2 rows and links". */
export const stripMd = (s) =>
  s
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .replace(/<[^>]+>/g, "")
    .trim();

/** The id GitHub gives a heading: lower case, punctuation removed, spaces become hyphens. */
export const slugifyHeading = (text) =>
  stripMd(text)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\- _]/gu, "")
    .replace(/ /g, "-");

/** A slug for page addresses: letters and digits only, words joined by hyphens. */
export const slugifyPage = (text) =>
  stripMd(text)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");

/** HTML to plain text (for descriptions and the search index). */
export const htmlToText = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<button[\s\S]*?<\/button>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

/** A highlighted code block with its copy button (used by Markdown fences and by the demo sources). */
export function codeBlockHtml(text, lang = "", tagFramework = true) {
  const framework = tagFramework ? frameworkOf(lang) : null;
  const body = highlight(text, lang);
  return (
    `<div class="code"${lang ? ` data-lang="${escapeHtml(lang)}"` : ""}${framework ? ` data-framework="${framework}"` : ""}>` +
    `<div class="code-bar"><span class="code-lang">${escapeHtml(lang || "text")}</span>` +
    `<button type="button" class="code-copy" aria-label="Copy the code">Copy</button></div>` +
    `<pre><code class="hljs${lang ? ` language-${escapeHtml(lang)}` : ""}">${body}</code></pre></div>\n`
  );
}

/**
 * A Markdown converter.
 * @param {{ resolveHref?: (href: string) => ({ href: string | null, external?: boolean }) }} options
 */
export function createMarkdown({ resolveHref, tagFramework = true } = {}) {
  const marked = new Marked({
    gfm: true,
    renderer: {
      // Headings carry the id and a link to themselves (the id is put on the token before rendering)
      heading(token) {
        const inner = this.parser.parseInline(token.tokens);
        const id = token.id || slugifyHeading(token.text);
        const level = Math.min(Math.max(token.depth, 1), 6);
        return `<h${level} id="${escapeHtml(id)}">${inner}<a class="anchor" href="#${escapeHtml(id)}" aria-label="Link to this section">#</a></h${level}>\n`;
      },
      // Code: highlighted, with a bar for the copy button
      code(token) {
        return codeBlockHtml(token.text, (token.lang || "").split(/\s+/)[0], tagFramework);
      },
      // Links inside the documentation point at the pages of the site; outside links open in a new tab
      link(token) {
        const inner = this.parser.parseInline(token.tokens);
        const target = resolveHref ? resolveHref(token.href) : { href: token.href, external: /^https?:/i.test(token.href) };
        if (!target.href) return inner;
        const title = token.title ? ` title="${escapeHtml(token.title)}"` : "";
        const ext = target.external ? ' target="_blank" rel="noopener noreferrer"' : "";
        return `<a href="${escapeHtml(target.href)}"${title}${ext}>${inner}</a>`;
      },
    },
  });
  /** Renders tokens (as produced by `marked.lexer`) to HTML. */
  const render = (tokens) =>
    marked
      .parser(tokens)
      // A wide table scrolls sideways inside its own box instead of stretching the page
      .replace(/<table>/g, '<div class="table-wrap"><table>')
      .replace(/<\/table>/g, "</table></div>");
  return { marked, render, lex: (src) => marked.lexer(src), parseBlock: (src) => render(marked.lexer(src)) };
}
