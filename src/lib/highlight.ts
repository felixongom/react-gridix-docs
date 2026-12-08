// Colours code in the browser, for the code that is made on the page (the home page grid writes its own code as you switch features on).
// The code blocks of the documentation are coloured at build time by scripts/lib/markdown.mjs; both use highlight.js, so they look the same.
import hljs from "highlight.js/lib/core";
import typescript from "highlight.js/lib/languages/typescript";

hljs.registerLanguage("typescript", typescript);

/** The HTML of `code` with a <span class="hljs-..."> around every keyword, string, comment and so on (the text is escaped). */
export function highlightTs(code: string): string {
  return hljs.highlight(code, { language: "typescript", ignoreIllegals: true }).value;
}
