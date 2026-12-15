"use client";
import { projects, type Project } from "@/lib/projects";
import { Rise, Roll, Up } from "./motion/Text";
import { ProjectPreview } from "./motion/ProjectPreview";


const listJoin = (xs: readonly string[]) =>
  xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;

function Row({ p, index }: { p: Project; index: number }) {
  const primary = p.live ?? p.repo;
  return (
    <article
      {...(p.image
        ? { "data-preview": p.image, "data-label": p.live ? "Visit site" : "View code" }
        : { "data-cursor": p.live ? "Visit" : p.repo ? "Code" : undefined })}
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
        <p className="mt-1 text-sm text-graphite">{p.focus} · {p.year}</p>
      </header>
      <div className="md:col-span-6">
        <p className="max-w-[58ch]">{p.summary}</p>
        <p className="mt-3 text-sm text-graphite">Built with {listJoin(p.stack)}.</p>
        {/* touch screens can't hover, so they see the screenshot in the row */}
        {p.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.image} alt={`${p.title} screenshot`} width={1200} height={611} loading="lazy" decoding="async"
            className="mt-5 aspect-[1200/611] w-full rounded-xl border border-line object-cover pointer-fine:hidden" />
        )}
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
  return (
    <section id="work" aria-labelledby="work-title" className="shell pb-[var(--section-y)]">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <Rise as="h2" id="work-title" text="Selected work" className="wide text-[length:var(--text-3xl)] font-semibold leading-none tracking-[-0.03em]" />
        <Up as="p" delay={200} className="max-w-[40ch] text-graphite">{projects.length} projects, each picked for a different kind of problem.</Up>
      </div>
      <ul className="isolate mt-10 border-b border-line">
        {projects.map((p, i) => (
          <Up as="li" key={p.slug} delay={Math.min(i, 3) * 60} className="border-t border-line">
            <Row p={p} index={i} />
          </Up>
        ))}
      </ul>
      <ProjectPreview />
    </section>
  );
}
