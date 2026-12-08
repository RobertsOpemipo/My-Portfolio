"use client";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/lib/profile";
import { ALLOW_VISITOR_THEME_SWITCH } from "@/lib/themes";
import { useScrollSpy } from "@/hooks/useScrollSpy";
import { useTheme } from "./ThemeProvider";
import { TemplateCards } from "./TemplateCards";
import { IconClose, IconGrid, IconHome, IconMail, IconMoon, IconPalette, IconSun, IconUser } from "./Icons";

const LINKS = [
  { id: "top", label: "Home", Icon: IconHome },
  { id: "work", label: "Work", Icon: IconGrid },
  { id: "about", label: "About", Icon: IconUser },
  { id: "contact", label: "Contact", Icon: IconMail },
];
const IDS = LINKS.map((l) => l.id);

export function Nav() {
  const active = useScrollSpy(IDS);
  const { mode, toggleMode } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const openPicker = () => dialogRef.current?.showModal();
  const closePicker = () => dialogRef.current?.close();

  const ModeIcon = mode === "dark" ? IconSun : IconMoon;
  const modeLabel = mode === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <>
      <a href="#work" className="sr-only z-[100] rounded-control bg-accent px-4 py-2 text-accent-fg focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to projects
      </a>

      {/* Top bar: full nav ≥768px, brand + mode toggle below */}
      <header
        className="fixed inset-x-0 top-0 z-50"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        <div className="container-x pt-3">
          <nav
            aria-label="Primary"
            className={`flex h-14 items-center justify-between gap-4 rounded-[var(--r-control)] border px-3 transition-[background-color,border-color,box-shadow] duration-300 md:px-4 ${
              scrolled ? "border-line bg-bg/75 shadow-e2 backdrop-blur-xl" : "border-transparent bg-transparent"
            }`}
          >
            <a href="#top" className="flex min-h-11 items-center gap-2 font-display text-lg font-bold soft:font-normal">
              <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-accent text-sm text-accent-fg soft:hidden">OR</span>
              <span>{profile.name}</span>
            </a>

            <ul className="hidden items-center gap-1 md:flex">
              {LINKS.map((l) => (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    aria-current={active === l.id ? "location" : undefined}
                    className={`relative inline-flex min-h-11 items-center rounded-control px-4 text-sm font-medium transition-colors ${
                      active === l.id ? "text-fg" : "text-muted hover:text-fg"
                    }`}
                  >
                    {l.label}
                    {active === l.id && <span aria-hidden="true" className="absolute inset-x-4 bottom-2 h-0.5 rounded-full bg-accent" />}
                  </a>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-1">
              <button onClick={toggleMode} aria-label={modeLabel} title={modeLabel}
                className="grid size-11 place-items-center rounded-control text-muted transition-colors hover:bg-sunken hover:text-fg">
                <ModeIcon />
              </button>
              {ALLOW_VISITOR_THEME_SWITCH && (
                <button onClick={openPicker} aria-haspopup="dialog"
                  className="hidden min-h-11 items-center gap-2 rounded-control border border-line px-4 text-sm font-medium hover:border-accent md:inline-flex">
                  <IconPalette size={18} /> Templates
                </button>
              )}
            </div>
          </nav>
        </div>
      </header>

      {/* Bottom nav: <768px, thumb zone, 64px + safe-area */}
      <nav aria-label="Primary mobile"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-bg/85 backdrop-blur-xl md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        <ul className={`mx-auto grid h-[var(--bottom-nav-h)] max-w-md ${ALLOW_VISITOR_THEME_SWITCH ? "grid-cols-5" : "grid-cols-4"}`}>
          {LINKS.map(({ id, label, Icon }) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={active === id ? "location" : undefined}
                className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${active === id ? "text-accent-ink" : "text-muted"}`}>
                <Icon size={22} />
                {label}
              </a>
            </li>
          ))}
          {ALLOW_VISITOR_THEME_SWITCH && <li>
            {(
              <button onClick={openPicker} aria-haspopup="dialog" className="flex h-full w-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-muted">
                <IconPalette size={22} /> Theme
              </button>
            )}
          </li>}
        </ul>
      </nav>

      <dialog
        ref={dialogRef}
        aria-labelledby="picker-title"
        onClick={(e) => { if (e.target === dialogRef.current) closePicker(); }}
        className="m-auto w-[min(44rem,calc(100vw-2rem))] max-h-[85dvh] overflow-y-auto rounded-card border border-line bg-bg p-0 text-fg shadow-e3 open:animate-[fadeIn_250ms_ease-out]"
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-line bg-bg/90 px-5 py-4 backdrop-blur">
          <h2 id="picker-title" className="text-[length:var(--text-step-2)] font-semibold">Pick a template</h2>
          <button onClick={closePicker} aria-label="Close" className="grid size-11 place-items-center rounded-control hover:bg-sunken"><IconClose /></button>
        </div>
        <div className="p-5">
          <TemplateCards compact onPicked={closePicker} />
          <p className="mt-4 text-sm text-muted">Use the arrow keys to preview. Your choice is saved on this device.</p>
        </div>
      </dialog>
    </>
  );
}
