"use client";
import { useEffect } from "react";

/** Registers the offline service worker in production only (dev SW caching causes stale-code confusion). */
export function SWRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const id = setTimeout(() => navigator.serviceWorker.register("/sw.js").catch(() => {}), 3000);
    return () => clearTimeout(id);
  }, []);
  return null;
}
