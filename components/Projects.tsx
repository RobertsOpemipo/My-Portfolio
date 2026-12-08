"use client";
import { useMemo, useState } from "react";
import { categories, projects, type Project } from "@/lib/projects";

type Cat = (typeof categories)[number];

const listJoin = (xs: readonly string[]) =>
  xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;

function Row({ p }: { p: Project }) {
  const primary = p.live ?? p.repo;
  return (
    <article className="grid gap-x-8 gap-y-3 py-8 md:grid-cols-12 md:py-10">
      <header className="md:col-span-4">
        <h3 className="semi-wide text-[length:var(--text-xl)] font-semibold leading-tight tracking-[-0.02em]">
          {primary ? (
            <a href={primary} target="_blank" rel="noopener noreferrer" className="link">
              {p.title}<span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : p.title}
        </h3>
        <p className="mt-1 text-sm text-graphite">{p.year}</p>
      </header>
      <div className="md:col-span-6">
        <p className="max-w-[58ch]">{p.summary}</p>
        <p className="mt-3 text-sm text-graphite">Built with {listJoin(p.stack)}.</p>
      </div>
      <div className="flex gap-6 text-sm font-medium md:col-span-2 md:flex-col md:items-end md:gap-2">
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
  const counts = useMemo(
    () => Object.fromEntries(categories.map((c) => [c, c === "All" ? projects.length : projects.filter((p) => p.categories.includes(c)).length])),
    [],
  );
  const list = cat === "All" ? projects : projects.filter((p) => p.categories.includes(cat));

  return (
    <section id="work" aria-labelledby="work-title" className="shell pb-[var(--section-y)]">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <h2 id="work-title" className="wide text-[length:var(--text-3xl)] font-semibold leading-none tracking-[-0.03em]">Selected work</h2>
        <div role="group" aria-label="Filter projects" className="-mx-[var(--gutter)] flex gap-1 overflow-x-auto px-[var(--gutter)] [scrollbar-width:none] md:mx-0 md:px-0">
          {categories.map((c) => (
            <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c}
              className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors duration-200 ${
                cat === c ? "border-ink bg-ink text-fog" : "border-transparent text-graphite hover:border-control hover:text-ink"}`}>
              {c}<span className={`tabular-nums ${cat === c ? "text-fog/70" : "text-graphite/80"}`}>{counts[c]}</span>
            </button>
          ))}
        </div>
      </div>
      <p aria-live="polite" className="sr-only">{list.length} projects shown</p>
      <ul className="mt-10 border-b border-line">
        {list.map((p) => <li key={p.slug} className="border-t border-line">{<Row p={p} />}</li>)}
      </ul>
    </section>
  );
}
