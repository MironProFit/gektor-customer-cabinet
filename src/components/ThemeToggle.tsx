"use client";

import { useEffect } from "react";
import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "gektor-theme";

function applyTheme(isDark: boolean) {
  const root = document.documentElement;
  root.classList.toggle("dark", isDark);
  root.style.colorScheme = isDark ? "dark" : "light";
}

export default function ThemeToggle() {
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (event: MediaQueryListEvent) => {
      try {
        if (window.localStorage.getItem(STORAGE_KEY)) return;
      } catch {
        // If localStorage is unavailable, follow the system setting.
      }
      applyTheme(event.matches);
    };
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  function handleToggle() {
    const isDark = !document.documentElement.classList.contains("dark");
    applyTheme(isDark);
    try {
      window.localStorage.setItem(STORAGE_KEY, isDark ? "dark" : "light");
    } catch {
      // Theme still switches for this page even without storage access.
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label="Переключить тему"
      title="Переключить тему"
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-paper text-ink-soft transition hover:border-line-strong hover:bg-surface-hover hover:text-ink"
    >
      <Moon className="h-4 w-4 dark:hidden" aria-hidden="true" />
      <Sun className="hidden h-4 w-4 dark:block" aria-hidden="true" />
    </button>
  );
}
