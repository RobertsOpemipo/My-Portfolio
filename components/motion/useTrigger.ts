"use client";
import { useEffect, useRef, useState } from "react";

/**
 * When should an entrance play?
 *  "intro": once the loader has lifted (html[data-intro=seen]), so the hero choreographs after it
 *  "view":  when the element scrolls 15% into the viewport
 */
export function useTrigger<T extends Element>(mode: "intro" | "view") {
  const ref = useRef<T | null>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (mode === "intro") {
      const html = document.documentElement;
      const check = () => { if (html.dataset.intro === "seen") { setOn(true); mo.disconnect(); } };
      const mo = new MutationObserver(check);
      mo.observe(html, { attributes: true, attributeFilter: ["data-intro"] });
      check();
      return () => mo.disconnect();
    }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { rootMargin: "0px 0px -15% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [mode]);
  return [ref, on] as const;
}
