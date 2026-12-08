"use client";
// The colour theme of the site. "light" or "dark" is kept in the `data-theme` attribute of <html>; without it the system decides.
// The inline script in app/layout.tsx applies the stored choice before the first paint, so the page never flashes.
import { useSyncExternalStore } from "react";

export type ThemeId = "light" | "dark";

const KEY = "rg-docs-theme";
const EVENT = "rg-theme-change";

/** The theme in use now: the chosen one, or the system's. */
export function currentTheme(): ThemeId {
  if (typeof document === "undefined") return "light";
  const chosen = document.documentElement.dataset.theme;
  if (chosen === "dark" || chosen === "light") return chosen;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Chooses a theme and remembers it. */
export function setTheme(id: ThemeId): void {
  document.documentElement.dataset.theme = id;
  try {
    localStorage.setItem(KEY, id);
  } catch {
    // storage can be blocked: the choice then lasts until the page is closed
  }
  window.dispatchEvent(new Event(EVENT));
}

const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
  mq?.addEventListener("change", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    mq?.removeEventListener("change", cb);
  };
};

/** The theme in use, updated when it changes. */
export function useTheme(): ThemeId {
  return useSyncExternalStore(subscribe, currentTheme, () => "light");
}
