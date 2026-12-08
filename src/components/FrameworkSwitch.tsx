"use client";
// React / Vue switch of the header. Vue is shown but disabled until the Vue package exists (FRAMEWORKS in lib/framework.ts).
// Once Vue is enabled, the switch hides the React code samples and shows the Vue ones (see the rules in globals.css).
import { useEffect } from "react";
import { FRAMEWORKS } from "../lib/frameworks";
import { restoreFramework, setFramework, useFramework } from "../lib/framework";

export function FrameworkSwitch() {
  const current = useFramework();

  // Applies `?framework=` and the stored choice once, when the page starts
  useEffect(() => {
    restoreFramework();
  }, []);

  return (
    <div className="inline-flex overflow-hidden rounded border border-rule-strong" role="group" aria-label="Framework">
      {FRAMEWORKS.map((f) => (
        <button
          key={f.id}
          type="button"
          // Tailwind: the pressed one is solid magenta; a disabled one is faint; a divider sits between the two buttons
          className="cursor-pointer border-0 bg-transparent px-2.5 py-1 text-[13.5px] text-ink-soft aria-pressed:bg-magenta-solid aria-pressed:text-white enabled:hover:text-magenta disabled:cursor-not-allowed disabled:text-ink-faint [&+button]:border-l [&+button]:border-rule-strong max-[480px]:px-2"
          aria-pressed={current === f.id}
          disabled={!f.enabled}
          title={f.enabled ? `Show ${f.label} examples` : `${f.label} version: coming soon`}
          onClick={() => setFramework(f.id)}
        >
          {f.label}
          {!f.enabled && <span className="visually-hidden"> (coming soon)</span>}
        </button>
      ))}
    </div>
  );
}
