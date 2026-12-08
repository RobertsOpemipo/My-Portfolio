"use client";
import { useSyncExternalStore } from "react";

/** SSR-safe media query hook (API modelled on usehooks.com/usemediaquery). */
export function useMediaQuery(query: string, serverFallback = false): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", cb);
      return () => mql.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => serverFallback,
  );
}

export const usePrefersReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");
export const useIsCoarsePointer = () => useMediaQuery("(pointer: coarse)");
