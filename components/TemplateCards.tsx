"use client";
import { THEMES, THEME_IDS } from "@/lib/themes";
import { useTheme } from "./ThemeProvider";
import { IconBall, IconCheck, IconCode, IconCross, IconMusic } from "./Icons";

const glyph = { soft: IconCross, grace: IconCross, court: IconBall, studio: IconMusic, circuit: IconCode } as const;

/** Radio-group of templates. Arrow keys move between options (WAI-ARIA radiogroup pattern). */
export function TemplateCards({ compact = false, onPicked }: { compact?: boolean; onPicked?: () => void }) {
  const { theme, setTheme } = useTheme();

  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const i = THEME_IDS.indexOf(theme);
    const delta = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = THEME_IDS[(i + delta + THEME_IDS.length) % THEME_IDS.length];
    setTheme(next);
    (e.currentTarget.querySelector(`[data-id="${next}"]`) as HTMLElement | null)?.focus();
  };

  return (
    <div role="radiogroup" aria-label="Site template" onKeyDown={onKey}
      className={compact ? "grid gap-3 sm:grid-cols-2" : "grid gap-4 sm:grid-cols-2 xl:grid-cols-4"}>
      {THEME_IDS.map((id) => {
        const t = THEMES[id];
        const G = glyph[id];
        const selected = theme === id;
        return (
          <button
            key={id}
            data-id={id}
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => { setTheme(id); onPicked?.(); }}
            className={`lift group relative flex min-h-11 flex-col overflow-hidden rounded-card border text-left transition-colors ${
              selected ? "border-accent bg-elev shadow-e2" : "border-line bg-elev/60 hover:border-accent/60"
            }`}
          >
            {/* mini preview: the template's own palette, independent of the active theme */}
            <span aria-hidden="true" className="relative flex h-24 items-end gap-1.5 p-3" style={{ background: t.swatch[0] }}>
              <G size={28} style={{ color: t.swatch[2], position: "absolute", right: 12, top: 12 }} />
              <span className="h-2 w-16 rounded-full" style={{ background: t.swatch[1], opacity: 0.9 }} />
              <span className="h-2 w-8 rounded-full" style={{ background: t.swatch[2] }} />
              <span className="h-2 w-5 rounded-full" style={{ background: t.swatch[3] }} />
            </span>
            <span className="flex flex-1 flex-col gap-1 p-4">
              <span className="flex items-center justify-between">
                <span className="font-display text-[length:var(--text-step-1)] font-semibold">{t.name}</span>
                <span className="font-mono text-xs uppercase tracking-widest text-muted">{t.inspiration}</span>
              </span>
              {!compact && <span className="text-sm text-muted">{t.tagline}</span>}
              <span className="mt-1 text-xs text-muted">3D: {t.scene}</span>
            </span>
            {selected && (
              <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-accent-fg">
                <IconCheck size={14} /> Active
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
