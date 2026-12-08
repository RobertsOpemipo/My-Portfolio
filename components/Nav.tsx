"use client";
import { useEffect, useState } from "react";
import { profile } from "@/lib/profile";
import { useScrollSpy } from "@/hooks/useScrollSpy";
import { ModeToggle } from "./ModeToggle";

const LINKS = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];
const IDS = ["top", ...LINKS.map((l) => l.id)];

export function Nav() {
  const active = useScrollSpy(IDS);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <>
      <a href="#work" className="sr-only z-[110] rounded-full bg-ink px-4 py-2 text-fog focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to work
      </a>
      <header className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300 ${scrolled ? "border-b border-line bg-fog/80 backdrop-blur-lg" : "border-b border-transparent"}`}
        style={{ paddingTop: "env(safe-area-inset-top)" }}>
        <nav aria-label="Primary" className="shell flex h-16 items-center justify-between gap-6">
          {/* the hero already shows the name huge; the nav only shows it once you've scrolled past */}
          <a href="#top" className={`semi-wide hidden min-h-11 items-center font-semibold transition-opacity duration-300 sm:flex ${scrolled ? "opacity-100" : "pointer-events-none opacity-0"}`}
            tabIndex={scrolled ? 0 : -1}>
            {profile.name}
          </a>
          <div className="flex flex-1 items-center justify-between gap-2 sm:flex-none sm:justify-end">
            <ul className="flex items-center gap-1 sm:gap-2">
              {LINKS.map((l) => (
                <li key={l.id}>
                  <a href={`#${l.id}`} aria-current={active === l.id ? "location" : undefined}
                    className={`flex min-h-11 items-center px-2.5 text-sm font-medium transition-colors ${active === l.id ? "text-ink" : "text-graphite hover:text-ink"}`}>
                    <span className={`link ${active === l.id ? "[background-size:100%_1px]" : ""}`}>{l.label}</span>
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
