// "Previous" and "Next" links at the end of a documentation page (the order is the order of the sidebar).
import Link from "next/link";
import { docs } from "../lib/docs";
import type { DocPageData } from "../lib/types";

export function PrevNext({ page }: { page: DocPageData }) {
  const prev = page.prev ? docs.pages[page.prev] : null;
  const next = page.next ? docs.pages[page.next] : null;
  if (!prev && !next) return null;
  return (
    <nav className="pager mt-14 flex justify-between gap-4 border-t border-rule pt-5" aria-label="Previous and next page">
      {prev ? (
        <Link href={prev.href} rel="prev" className="block max-w-[48%] text-ink no-underline">
          <small className="block text-[13px] text-ink-faint">Previous</small>
          <strong className="font-display font-semibold text-magenta">{prev.title}</strong>
        </Link>
      ) : (
        <span />
      )}
      {next && (
        <Link href={next.href} rel="next" className="ml-auto block max-w-[48%] text-right text-ink no-underline">
          <small className="block text-[13px] text-ink-faint">Next</small>
          <strong className="font-display font-semibold text-magenta">{next.title}</strong>
        </Link>
      )}
    </nav>
  );
}
