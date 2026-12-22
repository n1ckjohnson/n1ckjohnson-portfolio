"use client";

import { useSyncExternalStore } from "react";

declare global {
  interface Window {
    __theme?: () => void;
  }
}

type Theme = "light" | "dark";

// The theme lives on <html data-theme>, set by the head script in app/layout.tsx.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

const read = (): Theme => (document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");

/**
 * A quiet dot in the top-right corner that switches between light and dark.
 * Desktop only: CSS hides it without a fine pointer, where the page follows
 * the operating system instead. The choice is saved for the next visit.
 */
export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, read, () => "light" as Theme);
  const next: Theme = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={next === "dark" ? "Dark mode" : "Light mode"}
      onClick={() => {
        try {
          localStorage.setItem("theme", next);
        } catch {
          document.documentElement.setAttribute("data-theme", next);
          return;
        }
        window.__theme?.();
      }}
    >
      <span aria-hidden="true" />
    </button>
  );
}
