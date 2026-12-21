"use client";
import { useEffect, useState } from "react";
import { profile } from "@/lib/profile";
import { useScrollSpy } from "@/hooks/useScrollSpy";
import { ModeToggle } from "./ModeToggle";
import { Roll } from "./motion/Text";

const LINKS = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];
const IDS = ["top", ...LINKS.map((l) => l.id)];

/** `home` is false on subpages: links then go back to the home page's sections, and the name always shows. */
export function Nav({ home = true }: { home?: boolean }) {
  const spy = useScrollSpy(IDS);
  const active = home ? spy : "work";
  const [scrolledDown, setScrolled] = useState(false);
  const scrolled = scrolledDown || !home;
  const base = home ? "" : "/";
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <>
      <a href={home ? "#work" : "#main"} className="sr-only z-[110] rounded-full bg-ink px-4 py-2 text-fog focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        {home ? "Skip to work" : "Skip to content"}
      </a>
      <header className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300 ${scrolled ? "border-b border-line bg-fog/80 backdrop-blur-lg" : "border-b border-transparent"}`}
        style={{ paddingTop: "env(safe-area-inset-top)" }}>
        <nav aria-label="Primary" className="shell flex h-16 items-center justify-between gap-6">
          {/* the hero already shows the name huge; the nav only shows it once you've scrolled past */}
          <a href={home ? "#top" : "/"} className={`semi-wide hidden min-h-11 items-center font-semibold transition-opacity duration-300 sm:flex ${scrolled ? "opacity-100" : "pointer-events-none opacity-0"}`}
            tabIndex={scrolled ? 0 : -1}>
            <span className={`inline-block transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] ${scrolled ? "translate-y-0" : "translate-y-3"}`}>{profile.name}</span>
          </a>
          <div className="flex flex-1 items-center justify-between gap-2 sm:flex-none sm:justify-end">
            <ul className="flex items-center gap-1 sm:gap-2">
              {LINKS.map((l) => (
                <li key={l.id}>
                  <a href={`${base}#${l.id}`} aria-current={active === l.id ? (home ? "location" : "page") : undefined}
                    className={`roll-host relative flex min-h-11 items-center px-2.5 text-sm font-medium transition-colors ${active === l.id ? "text-ink" : "text-graphite hover:text-ink"}`}>
                    <Roll text={l.label} />
                    {/* active dot grows in under the current section */}
                    <span aria-hidden="true" className={`absolute bottom-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-violet transition-transform duration-300 ${active === l.id ? "scale-100" : "scale-0"}`} />
                  </a>
                </li>
              ))}
            </ul>
            <ModeToggle />
          </div>
        </nav>
      </header>
    </>
  );
}
