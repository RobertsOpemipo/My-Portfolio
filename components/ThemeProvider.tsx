"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { DEFAULT_THEME, STORAGE_KEYS, THEMES, isThemeId, type Mode, type ThemeId } from "@/lib/themes";

interface Ctx {
  theme: ThemeId;
  mode: Mode;
  setTheme: (t: ThemeId) => void;
  toggleMode: () => void;
}
const ThemeCtx = createContext<Ctx | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // The inline <ThemeScript> has already written data-theme/data-mode before paint,
  // so we read it back from the DOM rather than guessing (no flash, no hydration mismatch).
  const [theme, setThemeState] = useState<ThemeId>(DEFAULT_THEME);
  const [mode, setMode] = useState<Mode>(THEMES[DEFAULT_THEME].nativeMode);

  useEffect(() => {
    const el = document.documentElement;
    const t = el.dataset.theme;
    if (isThemeId(t)) setThemeState(t);
    if (el.dataset.mode === "light" || el.dataset.mode === "dark") setMode(el.dataset.mode);
  }, []);

  const apply = useCallback((t: ThemeId, m: Mode) => {
    const el = document.documentElement;
    const commit = () => {
      el.dataset.theme = t;
      el.dataset.mode = m;
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEMES[t].three[m].bg);
    };
    // Cross-fade the whole page where View Transitions exist; instant otherwise.
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const d = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (d.startViewTransition && !reduce) d.startViewTransition(commit);
    else commit();
  }, []);

  const setTheme = useCallback(
    (t: ThemeId) => {
      const m = THEMES[t].nativeMode; // switching template resets to its native mode
      setThemeState(t);
      setMode(m);
      try {
        localStorage.setItem(STORAGE_KEYS.theme, t);
        localStorage.removeItem(STORAGE_KEYS.mode);
      } catch {}
      apply(t, m);
    },
    [apply],
  );

  const toggleMode = useCallback(() => {
    setMode((prev) => {
      const next: Mode = prev === "dark" ? "light" : "dark";
      try { localStorage.setItem(STORAGE_KEYS.mode, next); } catch {}
      apply(theme, next);
      return next;
    });
  }, [apply, theme]);

  return <ThemeCtx.Provider value={{ theme, mode, setTheme, toggleMode }}>{children}</ThemeCtx.Provider>;
}

export function useTheme() {
  const c = useContext(ThemeCtx);
  if (!c) throw new Error("useTheme must be used inside <ThemeProvider>");
  return c;
}
