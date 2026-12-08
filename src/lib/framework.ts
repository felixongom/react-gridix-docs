"use client";
// The framework switch (React / Vue). The choice is kept in the `data-framework` attribute of <html>, so the stylesheet can
// hide the code samples of the other framework without any script running per sample (see globals.css).
import { useSyncExternalStore } from "react";

import { FRAMEWORKS, type FrameworkId } from "./frameworks";

const KEY = "rg-docs-framework";
const EVENT = "rg-framework-change";

/** The selected framework, read from the page. */
export function currentFramework(): FrameworkId {
  if (typeof document === "undefined") return "react";
  const v = document.documentElement.dataset.framework;
  return v === "vue" && FRAMEWORKS.find((f) => f.id === "vue")?.enabled ? "vue" : "react";
}

/** Selects a framework: the page attribute, the stored choice and every component that shows it. */
export function setFramework(id: FrameworkId): void {
  const info = FRAMEWORKS.find((f) => f.id === id);
  if (!info?.enabled) return;
  document.documentElement.dataset.framework = id;
  try {
    localStorage.setItem(KEY, id);
  } catch {
    // storage can be blocked: the choice then lasts until the page is closed
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Reads `?framework=vue` and the stored choice (called once, when the page starts). */
export function restoreFramework(): void {
  let id: string | null = null;
  try {
    id = new URLSearchParams(location.search).get("framework") ?? localStorage.getItem(KEY);
  } catch {
    // ignore: the default (React) applies
  }
  if (id === "react" || id === "vue") setFramework(id);
}

const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
};

/** The selected framework, updated when the switch changes. */
export function useFramework(): FrameworkId {
  return useSyncExternalStore(subscribe, currentFramework, () => "react");
}
