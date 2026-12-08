"use client";
import { useEffect, useState } from "react";

export function ModeToggle() {
  const [mode, setMode] = useState<"light" | "dark">("light");
  useEffect(() => { setMode(document.documentElement.dataset.mode === "dark" ? "dark" : "light"); }, []);
  const next = mode === "dark" ? "light" : "dark";
  const toggle = () => {
    document.documentElement.dataset.mode = next;
    try { localStorage.setItem("op-mode", next); } catch {}
    setMode(next);
  };
  return (
    <button onClick={toggle} aria-label={`Switch to ${next} mode`} title={`Switch to ${next} mode`}
      className="grid size-11 place-items-center rounded-full text-graphite transition-colors hover:text-ink">
      {/* half-filled disc: reads as "contrast" in both modes */}
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="8.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10 1.75a8.25 8.25 0 0 1 0 16.5z" fill="currentColor"
          style={{ transformOrigin: "10px 10px", transform: mode === "dark" ? "rotate(180deg)" : "none", transition: "transform 400ms cubic-bezier(.22,1,.36,1)" }} />
      </svg>
    </button>
  );
}
