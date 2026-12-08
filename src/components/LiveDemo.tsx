"use client";
// A live demo inside a page: the real component from demo/examples running next to its source.
// The demo code is only downloaded when the panel comes near the screen (or when "Run the demo" is pressed), so a page with
// several demos stays fast. A demo that throws shows its error in the panel instead of breaking the page.
import { Component, useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import Link from "next/link";
import { demoLoaders } from "../demos/registry";
import { repoFile } from "../lib/site";

interface Props {
  id: string;
  title: string;
  blurb?: string;
  /** Highlighted source (generated at build time). */
  sourceHtml: string;
  file: string;
  /** Start by itself when the panel comes into view (default), or wait for the button. */
  autoRun?: boolean;
  /** Show a link to the demo's own page. */
  link?: boolean;
}

class Boundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) return <div className="demo-error" role="alert">This demo stopped with an error: {this.state.error.message}</div>;
    return this.props.children;
  }
}

/** The "Styling" demo shows Tailwind classes on the grid, so the Tailwind script is loaded for it (once). */
function ensureTailwind(): Promise<void> {
  const w = window as unknown as { tailwind?: { config?: unknown } };
  if (w.tailwind || document.getElementById("tailwind-cdn")) return Promise.resolve();
  return new Promise((resolve) => {
    const s = document.createElement("script");
    s.id = "tailwind-cdn";
    s.src = "https://cdn.tailwindcss.com/3.4.17";
    s.onload = () => {
      // Tailwind's own reset must not restyle the docs page
      if (w.tailwind) w.tailwind.config = { corePlugins: { preflight: false } };
      resolve();
    };
    s.onerror = () => resolve(); // offline: the demo still runs, only its Tailwind classes have no effect
    document.head.appendChild(s);
  });
}

export function LiveDemo({ id, title, blurb, sourceHtml, file, autoRun = true, link = false }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<"demo" | "code">("demo");
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [Demo, setDemo] = useState<ComponentType | null>(null);
  const [message, setMessage] = useState("");

  const run = () => {
    if (status !== "idle") return;
    const loader = demoLoaders[id];
    if (!loader) {
      setStatus("error");
      setMessage(`There is no demo called “${id}”.`);
      return;
    }
    setStatus("loading");
    (id === "styling" ? ensureTailwind() : Promise.resolve())
      .then(loader)
      .then((C) => {
        setDemo(() => C); // a function in state must be wrapped, or React would call it
        setStatus("ready");
      })
      .catch((e: unknown) => {
        setMessage(e instanceof Error ? e.message : String(e));
        setStatus("error");
      });
  };

  // Runs the demo when it comes near the screen
  useEffect(() => {
    if (!autoRun || status !== "idle" || !root.current) return;
    if (typeof IntersectionObserver === "undefined") return run();
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          run();
        }
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(root.current);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRun, status]);

  const source = repoFile(file);

  return (
    <section className="demo-panel" ref={root} aria-label={`Live demo: ${title}`}>
      <div className="demo-panel-bar">
        <strong>{title}</strong>
        <span className="spacer" />
        <div className="demo-tabs" role="tablist" aria-label="View">
          <button type="button" role="tab" aria-selected={tab === "demo"} onClick={() => setTab("demo")}>
            Demo
          </button>
          <button type="button" role="tab" aria-selected={tab === "code"} onClick={() => setTab("code")}>
            Code
          </button>
        </div>
        {link && (
          <Link href={`/demos/${id}/`} className="edit-link" style={{ margin: 0 }}>
            Open alone
          </Link>
        )}
        {source && (
          <a href={source} className="edit-link" style={{ margin: 0 }} target="_blank" rel="noreferrer">
            Source
          </a>
        )}
      </div>
      {/* The demo stays mounted while the Code tab is shown, so nothing the reader did is lost */}
      <div className="demo-stage" hidden={tab !== "demo"}>
        {blurb && <p className="demo-note" style={{ margin: "0 0 12px" }}>{blurb}</p>}
        {status === "idle" && (
          <div className="demo-idle">
            <p>The demo runs here, with the real component.</p>
            <button type="button" className="btn" onClick={run}>
              Run the demo
            </button>
          </div>
        )}
        {status === "loading" && <div className="demo-idle" role="status">Loading the demo…</div>}
        {status === "error" && <div className="demo-error" role="alert">{message}</div>}
        {status === "ready" && Demo && (
          <Boundary>
            <Demo />
          </Boundary>
        )}
      </div>
      {tab === "code" && <div className="demo-source" dangerouslySetInnerHTML={{ __html: sourceHtml }} />}
    </section>
  );
}
