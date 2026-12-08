"use client";
import { useDeferredValue, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { categories, projects, type Project } from "@/lib/projects";
import { useTheme } from "./ThemeProvider";
import { SectionHeading } from "./SectionHeading";
import { IconArrowUpRight, IconGithub, IconSearchOff } from "./Icons";

type Cat = (typeof categories)[number];

function Cover({ p, className = "" }: { p: Project; className?: string }) {
  return (
    <div aria-hidden="true" className={`relative overflow-hidden ${className}`}
      style={{ background: `linear-gradient(135deg, ${p.cover[0]}, ${p.cover[1]})` }}>
      <span className="absolute inset-0 opacity-30 mix-blend-overlay" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, #fff 0, transparent 40%)" }} />
      <span className="absolute bottom-2 right-3 font-display text-5xl font-black leading-none text-white/85 md:text-6xl">{p.glyph}</span>
    </div>
  );
}

function Links({ p }: { p: Project }) {
  return (
    <div className="flex flex-wrap gap-2">
      {p.live && (
        <a href={p.live} target="_blank" rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-control bg-accent px-4 text-sm font-semibold text-accent-fg active:scale-[0.97]">
          Live demo <IconArrowUpRight size={16} /><span className="sr-only">of {p.title} (opens in a new tab)</span>
        </a>
      )}
      {p.repo && (
        <a href={p.repo} target="_blank" rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-control border border-line px-4 text-sm font-semibold hover:border-accent">
          <IconGithub size={16} /> Code<span className="sr-only"> for {p.title} on GitHub (opens in a new tab)</span>
        </a>
      )}
    </div>
  );
}

function Card({ p, wide = false }: { p: Project; wide?: boolean }) {
  return (
    <article className={`lift flex h-full flex-col overflow-hidden rounded-card border border-line bg-elev shadow-e1 ${wide ? "md:flex-row" : ""}`}>
      <Cover p={p} className={wide ? "aspect-[16/9] md:aspect-auto md:w-1/2 md:shrink-0" : "aspect-[16/9]"} />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-[length:var(--text-step-2)] font-semibold">{p.title}</h3>
          <span className="font-mono text-xs text-muted">{p.year}</span>
        </div>
        <p className="text-muted">{p.summary}</p>
        <ul className="mt-auto flex flex-wrap gap-1.5 pt-2" aria-label="Tech stack">
          {p.stack.map((s) => <li key={s} className="rounded-full bg-sunken px-2.5 py-1 font-mono text-xs text-muted">{s}</li>)}
        </ul>
        <Links p={p} />
      </div>
    </article>
  );
}

/** Soft template: a quiet index. More work, less noise. */
function IndexRow({ p }: { p: Project }) {
  const href = p.live ?? p.repo;
  return (
    <article className="group grid gap-x-8 gap-y-1 border-t border-line py-6 md:grid-cols-[4rem_minmax(0,1fr)_minmax(0,1.4fr)_6.5rem] md:items-baseline">
      <span className="font-mono text-xs tabular-nums text-muted">{p.year}</span>
      <h3 className="text-[length:var(--text-step-1)]">
        {href ? (
          <a href={href} target="_blank" rel="noopener noreferrer" className="decoration-line underline-offset-[6px] transition-colors group-hover:text-accent-ink hover:underline">
            {p.title}<span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : p.title}
      </h3>
      <div>
        <p className="text-muted">{p.summary}</p>
        <p className="mt-2 text-sm text-muted/80">{p.stack.join(", ")}</p>
      </div>
      <div className="flex gap-5 pt-2 text-sm md:justify-end md:pt-0">
        {p.live && <a href={p.live} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 text-accent-ink hover:underline md:min-h-0">Live<IconArrowUpRight size={14} /><span className="sr-only"> demo of {p.title}</span></a>}
        {p.repo && <a href={p.repo} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 text-muted hover:text-fg hover:underline md:min-h-0">Code<span className="sr-only"> for {p.title}</span></a>}
      </div>
    </article>
  );
}

/** Studio template: projects as a tracklist. */
function Track({ p, i }: { p: Project; i: number }) {
  return (
    <article className="group grid grid-cols-[2.5rem_1fr] items-center gap-4 rounded-card border border-transparent p-3 transition-colors hover:border-line hover:bg-elev md:grid-cols-[2.5rem_5rem_1fr_auto]">
      <span className="font-mono text-sm tabular-nums text-muted">{String(i + 1).padStart(2, "0")}</span>
      <Cover p={p} className="hidden aspect-square rounded-xl md:block" />
      <div className="min-w-0">
        <h3 className="text-[length:var(--text-step-1)] font-semibold">{p.title}</h3>
        <p className="line-clamp-2 text-sm text-muted">{p.summary}</p>
        <p className="mt-1 truncate font-mono text-xs text-accent-ink">{p.stack.join(" · ")}</p>
      </div>
      <div className="col-span-2 md:col-span-1"><Links p={p} /></div>
    </article>
  );
}

export function Projects() {
  const { theme } = useTheme();
  const soft = theme === "soft";
  const reduce = useReducedMotion();
  const [cat, setCat] = useState<Cat>("All");
  const [q, setQ] = useState("");
  const dq = useDeferredValue(q.trim().toLowerCase()); // keeps typing responsive (INP)

  const list = useMemo(
    () => projects.filter((p) =>
      (cat === "All" || p.categories.includes(cat)) &&
      (!dq || [p.title, p.summary, ...p.stack].join(" ").toLowerCase().includes(dq))),
    [cat, dq],
  );

  const wide = (p: Project) => cat === "All" && !dq && p.slug === "taskdeck";
  const reset = () => { setCat("All"); setQ(""); };

  return (
    <section id="work" aria-labelledby="work-title" className="section-y contain-section">
      <div className="container-x">
        <SectionHeading id="work-title" kicker="Work" title="Selected work"
          intro="Apps, client sites and experiments from the last few years." />

        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label="Filter by category" className="-mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
            {categories.map((c) => (
              <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c}
                className={`min-h-11 shrink-0 rounded-control border px-4 text-sm font-medium transition-colors duration-200 ${
                  soft
                    ? cat === c ? "border-line bg-elev text-fg shadow-e1" : "border-transparent text-muted hover:text-fg"
                    : cat === c ? "border-accent bg-accent text-accent-fg" : "border-line text-muted hover:border-accent hover:text-fg"}`}>
                {c}
              </button>
            ))}
          </div>
          {!soft && <label className="relative block lg:w-72">
            <span className="sr-only">Search projects</span>
            <input type="search" inputMode="search" enterKeyHint="search" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)}
              placeholder="Search by name or tech…"
              className="h-12 w-full rounded-control border border-line bg-elev px-4 text-base placeholder:text-muted/70 focus:border-accent focus:outline-none" />
          </label>}
        </div>

        <p aria-live="polite" className="sr-only">{list.length} project{list.length === 1 ? "" : "s"} shown</p>

        {list.length === 0 ? (
          <div className="grid place-items-center gap-4 rounded-card border border-dashed border-line px-6 py-16 text-center">
            <IconSearchOff size={40} className="text-muted" />
            <div>
              <p className="text-[length:var(--text-step-1)] font-semibold">Nothing matches &ldquo;{q || cat}&rdquo; yet</p>
              <p className="mt-1 text-muted">Try another keyword, or see everything I&apos;ve shipped.</p>
            </div>
            <button onClick={reset} className="min-h-11 rounded-control bg-accent px-5 font-semibold text-accent-fg">Show all projects</button>
          </div>
        ) : soft ? (
          <ul className="border-b border-line">
            {list.map((p) => <li key={p.slug}><IndexRow p={p} /></li>)}
          </ul>
        ) : theme === "studio" ? (
          <ol className="flex flex-col gap-1">
            {list.map((p, i) => <li key={p.slug}><Track p={p} i={i} /></li>)}
          </ol>
        ) : (
          <motion.ul layout={!reduce} className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {list.map((p) => (
                <motion.li key={p.slug} layout={!reduce}
                  initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className={wide(p) ? "sm:col-span-2" : ""}>
                  <Card p={p} wide={wide(p)} />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        )}
      </div>
    </section>
  );
}
