"use client";
import Lenis from "lenis";
import { useEffect } from "react";

/** Inertial scrolling (Lenis). Off for reduced motion and touch (native momentum is better there). */
export function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, anchors: { offset: -72 }, lerp: 0.09, smoothWheel: true });
    (window as Window & { __lenis?: Lenis }).__lenis = lenis;
    const html = document.documentElement;
    const sync = () => (html.classList.contains("intro-lock") ? lenis.stop() : lenis.start());
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => { mo.disconnect(); lenis.destroy(); };
  }, []);
  return null;
}
