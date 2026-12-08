"use client";
import { useCallback, useEffect, useRef, useState } from "react";

const GLYPHS = "abcdefghijklmnopqrstuvwxyz0123456789@#%&*";

/** Text decodes from random glyphs, left to right, over ~500ms. */
export function useScramble(text: string) {
  const [out, setOut] = useState(text);
  const raf = useRef(0);
  const run = useCallback((next: string) => {
    cancelAnimationFrame(raf.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setOut(next); return; }
    const start = performance.now();
    const dur = 520;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      const settled = Math.floor(p * next.length);
      setOut(next.split("").map((c, i) => (i < settled || c === " " ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join(""));
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, []);
  useEffect(() => { run(text); }, [text, run]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return out;
}
