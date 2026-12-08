"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { categories, projects, type Project } from "@/lib/projects";
import { Rise, Roll } from "./motion/Text";

type Cat = (typeof categories)[number];

const listJoin = (xs: readonly string[]) =>
  xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;

function Row({ p, index }: { p: Project; index: number }) {
  const primary = p.live ?? p.repo;
  return (
    <article data-cursor={p.live ? "Visit" : p.repo ? "Code" : undefined}
      className="group relative grid gap-x-8 gap-y-3 py-8 md:grid-cols-12 md:py-10">
      {/* hover wash that sweeps in from the left */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 -inset-x-[var(--gutter)] -z-10 origin-left scale-x-0 bg-paper transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-x-100 md:-inset-x-4" />
      <span aria-hidden="true" className="semi-wide absolute right-0 top-8 hidden text-sm tabular-nums text-graphite md:block md:top-10">{String(index + 1).padStart(2, "0")}</span>
      <header className="md:col-span-4">
        <h3 className="semi-wide text-[length:var(--text-xl)] font-semibold leading-tight tracking-[-0.02em]">
          {primary ? (
            <a href={primary} target="_blank" rel="noopener noreferrer" className="roll-host after:absolute after:inset-0 after:content-['']">
              <span className="inline-block transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-x-2"><Roll text={p.title} /></span><span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : p.title}
        </h3>
        <p className="mt-1 text-sm text-graphite">{p.year}</p>
      </header>
      <div className="md:col-span-6">
        <p className="max-w-[58ch]">{p.summary}</p>
        <p className="mt-3 text-sm text-graphite">Built with {listJoin(p.stack)}.</p>
      </div>
      <div className="flex gap-6 text-sm font-medium relative z-10 md:col-span-2 md:flex-col md:items-end md:gap-2 md:pt-8">
        {p.live && (
          <a href={p.live} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-violet md:min-h-0">
            <span className="link">Visit site</span><span className="sr-only">: {p.title} (opens in a new tab)</span>
          </a>
        )}
        {p.repo && (
          <a href={p.repo} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-graphite hover:text-ink md:min-h-0">
            <span className="link">Source code</span><span className="sr-only">: {p.title} on GitHub (opens in a new tab)</span>
          </a>
        )}
      </div>
    </article>
  );
}

export function Projects() {
  const [cat, setCat] = useState<Cat>("All");
  const reduce = useReducedMotion();
  const counts = useMemo(
    () => Object.fromEntries(categories.map((c) => [c, c === "All" ? projects.length : projects.filter((p) => p.categories.includes(c)).length])),
    [],
  );
  const list = cat === "All" ? projects : projects.filter((p) => p.categories.includes(cat));

  return (
    <section id="work" aria-labelledby="work-title" className="shell pb-[var(--section-y)]">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <Rise as="h2" id="work-title" text="Selected work" className="wide text-[length:var(--text-3xl)] font-semibold leading-none tracking-[-0.03em]" />
        <div role="group" aria-label="Filter projects" className="isolate -mx-[var(--gutter)] flex gap-1 overflow-x-auto px-[var(--gutter)] [scrollbar-width:none] md:mx-0 md:px-0">
          {categories.map((c) => (
            <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c}
              className={`relative inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors duration-200 ${
                cat === c ? "border-transparent text-fog" : "border-transparent text-graphite hover:border-control hover:text-ink"}`}>
              {/* the ink pill slides between filters */}
              {cat === c && <motion.span layoutId="filter-pill" aria-hidden="true" className="absolute inset-0 -z-10 rounded-full bg-ink" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
              {c}<span className={`tabular-nums ${cat === c ? "text-fog/70" : "text-graphite/80"}`}>{counts[c]}</span>
            </button>
          ))}
        </div>
      </div>
      <p aria-live="polite" className="sr-only">{list.length} projects shown</p>
      <ul className="isolate mt-10 border-b border-line">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((p, i) => (
            <motion.li key={p.slug} layout={!reduce} className="border-t border-line"
              initial={reduce ? false : { opacity: 0, y: 24, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduce ? undefined : { opacity: 0, y: -12, filter: "blur(6px)", transition: { duration: 0.2 } }}
              transition={{ type: "spring", stiffness: 260, damping: 32, delay: reduce ? 0 : Math.min(i, 8) * 0.035 }}>
              <Row p={p} index={i} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </section>
  );
}
