"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { profile } from "@/lib/profile";
import { Roll } from "./motion/Text";
import { FIT, FOOTER_ASPECT, FOOTER_ASPECT_COMPACT, FOOTER_BOX, TRACK, WORD } from "./three/wordmark";
import type { FooterSignal } from "./three/Scenes";

const FooterCanvas = dynamic(() => import("./three/Scenes").then((m) => m.FooterCanvas), { ssr: false });

const hasWebGL = () => {
  try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; }
};

const LINKS = [
  { label: "GitHub", href: profile.github, external: true },
  { label: "LinkedIn", href: profile.linkedin, external: true },
  { label: "Email", href: `mailto:${profile.email}` },
  { label: "Back to top", href: "#top" },
];

/**
 * Curtain footer: it sits fixed underneath the page (sticky bottom), and <main> scrolls up off it.
 * The wordmark is 3D (your name, with the boy sitting on the O): letters rise as the curtain opens.
 * Until the 3D is ready, or without WebGL, the same wordmark shows as text with the same rise in CSS.
 * Curtain progress goes into --p and a shared signal object, with no React renders per scroll.
 */
export function Footer() {
  const ref = useRef<HTMLElement>(null);
  const mark = useRef<HTMLParagraphElement>(null);
  const signal = useMemo<FooterSignal>(() => ({ p: 0, pointer: null }), []);
  const [mount3d, setMount3d] = useState(false); // load the 3D once the footer is getting close
  const [active, setActive] = useState(false); // render only while the curtain is open
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const main = document.querySelector("main");
    const el = ref.current, markEl = mark.current;
    if (!main || !el || !markEl) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const webgl = hasWebGL();
    let raf = 0;
    const update = () => {
      raf = 0;
      if (!main.isConnected) return;
      const h = el.offsetHeight;
      const bottom = main.getBoundingClientRect().bottom;
      const p = Math.min(1, Math.max(0, (innerHeight - bottom) / h));
      signal.p = p;
      if (!reduce) markEl.style.setProperty("--p", p.toFixed(3));
      if (webgl && bottom < innerHeight * 2.5) setMount3d(true);
      setActive(p > 0.001);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    const move = (e: PointerEvent) => { signal.pointer = { x: e.clientX, y: e.clientY }; };
    const leave = () => { signal.pointer = null; };
    update();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    return () => {
      removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf);
      removeEventListener("pointermove", move); document.removeEventListener("pointerleave", leave);
    };
  }, [signal]);

  return (
    <footer ref={ref} className="sticky bottom-0 z-0 overflow-hidden text-sm text-graphite"
      style={{ paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))" }}>
      <div className="shell pt-16 md:pt-24">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {profile.fullName}</p>
          <ul className="flex gap-6">
            {LINKS.map((l) => (
              <li key={l.label}>
                <a className="roll-host inline-flex min-h-11 items-center hover:text-ink" href={l.href}
                  {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  <Roll text={l.label} />
                </a>
              </li>
            ))}
          </ul>
        </div>
        {/* sized like the 3D scene: the word spans the width, with room above the O for the boy */}
        <div aria-hidden="true" className="relative mt-4 aspect-(--ar-compact) select-none [container-type:inline-size] sm:aspect-(--ar) md:mt-6"
          style={{ "--ar": FOOTER_ASPECT, "--ar-compact": FOOTER_ASPECT_COMPACT } as React.CSSProperties}>
          <p ref={mark}
            className="wordmark wide absolute inset-x-0 whitespace-nowrap text-center font-semibold leading-none text-ink transition-opacity duration-500"
            style={{
              "--p": 1,
              fontSize: `${100 / (WORD.width * FIT)}cqw`,
              letterSpacing: `${TRACK}em`,
              bottom: `${-FOOTER_BOX.bottom - 0.2}em`,
              opacity: ready ? 0 : 1,
            } as React.CSSProperties}>
            {[...profile.first].map((ch, i) => (
              <span key={i} className="c" style={{ "--i": Math.abs(i - 3) } as React.CSSProperties}>{ch}</span>
            ))}
          </p>
          {mount3d && (
            <div className="absolute inset-0 transition-opacity duration-500" style={{ opacity: ready ? 1 : 0 }}>
              <FooterCanvas signal={signal} active={active} onReady={() => setReady(true)} />
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
