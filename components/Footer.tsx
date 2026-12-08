"use client";
import { useEffect, useRef } from "react";
import { profile } from "@/lib/profile";
import { Roll } from "./motion/Text";

const LINKS = [
  { label: "GitHub", href: profile.github, external: true },
  { label: "Email", href: `mailto:${profile.email}` },
  { label: "Back to top", href: "#top" },
];

/**
 * Curtain footer: it sits fixed underneath the page (sticky bottom), and <main> scrolls up off it.
 * The wordmark's letters rise as the curtain opens; progress goes into --p with no React renders.
 */
export function Footer() {
  const ref = useRef<HTMLElement>(null);
  const mark = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const main = document.querySelector("main");
    if (!main || !ref.current || !mark.current) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const h = ref.current!.offsetHeight;
      const p = Math.min(1, Math.max(0, (innerHeight - main.getBoundingClientRect().bottom) / h));
      mark.current!.style.setProperty("--p", p.toFixed(3));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);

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
        <p ref={mark} aria-hidden="true"
          className="wordmark wide mt-6 select-none whitespace-nowrap text-center text-[19.5vw] font-semibold pb-[0.04em] leading-[0.9] tracking-[-0.06em] text-ink md:mt-10 md:text-[18.4vw]"
          style={{ "--p": 1 } as React.CSSProperties}>
          {[...profile.first].map((ch, i) => (
            <span key={i} className="c" style={{ "--i": Math.abs(i - 3) } as React.CSSProperties}>{ch}</span>
          ))}
        </p>
      </div>
    </footer>
  );
}
