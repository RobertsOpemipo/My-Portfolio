"use client";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { groups, projects, type Group, type Project } from "@/lib/projects";
import { caseStudies } from "@/lib/case-studies";

const hasCase = (slug: string) => caseStudies.some((c) => c.slug === slug);
import { Rise, Roll, Up } from "./motion/Text";
import { ProjectPreview } from "./motion/ProjectPreview";


const listJoin = (xs: readonly string[]) =>
  xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;

function Row({ p, index }: { p: Project; index: number }) {
  const study = hasCase(p.slug) ? `/work/${p.slug}` : null;
  const primary = study ?? p.live ?? p.repo;
  return (
    <article
      {...(p.image
        ? { "data-preview": p.image, "data-label": p.live ? "Visit site" : "View code" }
        : { "data-cursor": study ? "Read" : p.live ? "Visit" : p.repo ? "Code" : undefined })}
      className="group relative grid gap-x-8 gap-y-3 py-8 md:grid-cols-12 md:py-10">
      {/* hover wash that sweeps in from the left */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 -inset-x-[var(--gutter)] -z-10 origin-left scale-x-0 bg-paper transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-x-100 md:-inset-x-4" />
      <span aria-hidden="true" className="semi-wide absolute right-0 top-8 hidden text-sm tabular-nums text-graphite md:block md:top-10">{String(index + 1).padStart(2, "0")}</span>
      <header className="md:col-span-4">
        <h3 className="semi-wide text-[length:var(--text-xl)] font-semibold leading-tight tracking-[-0.02em]">
          {primary ? (
            <a href={primary} {...(study ? {} : { target: "_blank", rel: "noopener noreferrer" })} className="roll-host after:absolute after:inset-0 after:content-['']">
              <span className="inline-block transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-x-2"><Roll text={p.title} /></span><span className="sr-only">{study ? ": case study" : " (opens in a new tab)"}</span>
            </a>
          ) : p.title}
        </h3>
        {study && <span className="mt-2 inline-flex rounded-full bg-lilac/40 px-2.5 py-0.5 text-xs font-medium text-ink">Case study</span>}
        <p className="mt-1 text-sm text-graphite">{p.focus} <span className="whitespace-nowrap">· {p.year}</span></p>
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
        {study && (
          <Link href={study} className="inline-flex min-h-11 items-center text-violet md:min-h-0">
            <span className="link">Read case study</span><span className="sr-only">: {p.title}</span>
          </Link>
        )}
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

const EASE = [0.19, 1, 0.22, 1] as const;

export function Projects() {
  const [active, setActive] = useState<Group>(groups[0].id);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduce = useReducedMotion();
  const group = groups.find((g) => g.id === active)!;
  const shown = projects.filter((p) => p.group === active);

  // arrow keys move between tabs, as the ARIA tabs pattern expects
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = groups.length;
    const next = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n
      : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    setActive(groups[next].id);
    tabs.current[next]?.focus();
  };

  return (
    <section id="work" aria-labelledby="work-title" className="shell pb-[var(--section-y)]">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <Rise as="h2" id="work-title" text="Selected work" className="wide text-[length:var(--text-3xl)] font-semibold leading-none tracking-[-0.03em]" />
        <Up as="p" delay={200} className="max-w-[40ch] text-graphite">{projects.length} projects, each picked for a different kind of problem.</Up>
      </div>
      {/* the quickest route to how I think, for anyone short on time */}
      <Up as="p" delay={240} className="mt-6 text-graphite">
        Short on time? Read the case studies:{" "}
        {caseStudies.map((c, i) => {
          const proj = projects.find((x) => x.slug === c.slug)!;
          return (
            <span key={c.slug}>
              {i > 0 && (i === caseStudies.length - 1 ? " and " : ", ")}
              <Link href={`/work/${c.slug}`} className="link font-medium text-violet">{proj.title}</Link>
            </span>
          );
        })}
        .
      </Up>

      <Up delay={260} className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div role="tablist" aria-label="Project groups"
          className="-mx-[var(--gutter)] flex gap-1 overflow-x-auto px-[var(--gutter)] [scrollbar-width:none] md:mx-0 md:px-0">
          {groups.map((g, i) => {
            const on = g.id === active;
            const count = projects.filter((p) => p.group === g.id).length;
            return (
              <button key={g.id} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab"
                id={`tab-${g.id}`} aria-selected={on} aria-controls="work-panel" tabIndex={on ? 0 : -1}
                onClick={() => setActive(g.id)} onKeyDown={(e) => onKey(e, i)}
                className={`relative isolate inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors duration-300 ${on ? "text-paper" : "text-graphite hover:text-ink"}`}>
                {on && (
                  <motion.span layoutId="work-pill" aria-hidden="true" className="absolute inset-0 -z-10 rounded-full bg-ink"
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }} />
                )}
                {g.label}
                <span className={`tabular-nums text-xs ${on ? "text-paper/70" : "text-graphite/70"}`}>{count}</span>
              </button>
            );
          })}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p key={group.id} className="text-sm text-graphite md:text-right"
            initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: EASE }}>
            {group.blurb}
          </motion.p>
        </AnimatePresence>
      </Up>

      <div id="work-panel" role="tabpanel" aria-labelledby={`tab-${active}`} className="mt-6">
        <AnimatePresence mode="wait" initial={false}>
          <motion.ul key={active} className="isolate border-b border-line"
            initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18 }}>
            {shown.map((p, i) => (
              <motion.li key={p.slug} className="border-t border-line"
                initial={reduce ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: EASE, delay: i * 0.06 }}>
                <Row p={p} index={i} />
              </motion.li>
            ))}
          </motion.ul>
        </AnimatePresence>
      </div>
      <ProjectPreview />
    </section>
  );
}
