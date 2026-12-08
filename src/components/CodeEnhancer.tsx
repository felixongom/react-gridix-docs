"use client";
// Makes the "Copy" buttons of every code block work. The blocks are plain HTML written at build time, so one listener on the
// document serves all of them, including the ones inside the API reference and the demo source tabs.
import { useEffect } from "react";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // clipboard API refused (http page, no permission): fall back to a hidden textarea
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

export function CodeEnhancer() {
  useEffect(() => {
    const onClick = async (e: MouseEvent) => {
      const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>(".code-copy");
      if (!btn) return;
      const code = btn.closest(".code")?.querySelector("pre");
      if (!code) return;
      const ok = await copyText(code.textContent ?? "");
      const before = btn.dataset.label ?? btn.textContent ?? "Copy";
      btn.dataset.label = before;
      btn.textContent = ok ? "Copied" : "Press Ctrl+C";
      btn.dataset.done = ok ? "true" : "false";
      window.setTimeout(() => {
        btn.textContent = before;
        delete btn.dataset.done;
      }, 1600);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
