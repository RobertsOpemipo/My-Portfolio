import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { caseStudies, caseStudyFor } from "@/lib/case-studies";
import { projects } from "@/lib/projects";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Rise, Up } from "@/components/motion/Text";

export const dynamicParams = false;
export const generateStaticParams = () => caseStudies.map((c) => ({ slug: c.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cs = caseStudyFor(slug);
  const p = projects.find((x) => x.slug === slug);
  if (!cs || !p) return {};
  return {
    title: `${p.title}: case study`,
    description: cs.kicker,
    openGraph: { title: `${p.title}: case study`, description: cs.kicker, type: "article" },
  };
}

/** Left: a sticky label. Right: the content. Stacks on phones. */
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-x-8 gap-y-5 border-t border-line py-12 md:grid-cols-12 md:py-16">
      <Up as="h2" className="semi-wide text-sm font-semibold uppercase tracking-[0.08em] text-graphite md:sticky md:top-24 md:col-span-4 md:self-start">
        {title}
      </Up>
      <div className="md:col-span-8">{children}</div>
    </section>
  );
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const cs = caseStudyFor(slug);
  const p = projects.find((x) => x.slug === slug);
  if (!cs || !p) notFound();
  const others = caseStudies.filter((c) => c.slug !== slug);
  const next = projects.find((x) => x.slug === others[0]?.slug);

  return (
    <>
      <SmoothScroll />
      <Nav home={false} />
      <main id="main" className="relative z-10 border-b border-line bg-fog">
        <article className="shell pb-[var(--section-y)]">
          <header id="top" className="pt-28 md:pt-36">
            <Link href="/#work" className="inline-flex min-h-11 items-center text-sm text-graphite hover:text-ink">
              <span aria-hidden="true" className="mr-2">←</span>All work
            </Link>
            <p className="mt-6 text-sm text-graphite">Case study · {p.focus} · {p.year}</p>
            <Rise as="h1" trigger="intro" text={p.title}
              className="wide mt-3 block text-[length:var(--text-display)] font-semibold leading-[0.9] tracking-[-0.05em]" />
            <Up trigger="intro" delay={200} as="p" className="mt-8 max-w-[40ch] text-[length:var(--text-xl)] leading-snug tracking-[-0.01em]">
              {cs.kicker}
            </Up>
            <Up trigger="intro" delay={300} className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium">
              {p.repo && (
                <a href={p.repo} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-fog">
                  Source code<span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
              {p.live && (
                <a href={p.live} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-violet">
                  <span className="link">Visit site</span><span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
              <span className="text-graphite">{cs.status}</span>
            </Up>
          </header>

          <Up as="dl" delay={100} className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {cs.facts.map((f) => (
              <div key={f.label} className="bg-fog p-5">
                <dt className="text-xs font-medium uppercase tracking-[0.08em] text-graphite">{f.label}</dt>
                <dd className="mt-2 leading-snug">{f.value}</dd>
              </div>
            ))}
          </Up>

          <div className="mt-16">
            <Section title="The problem">
              {cs.problem.map((t, i) => (
                <Up key={i} as="p" delay={i * 60} className="mb-5 max-w-[62ch] text-[length:var(--text-lg)] leading-relaxed last:mb-0">{t}</Up>
              ))}
            </Section>

            <Section title="Decisions">
              <ol className="space-y-12">
                {cs.decisions.map((d, i) => (
                  <Up as="li" key={d.title} className="grid gap-3 sm:grid-cols-[3rem_1fr]">
                    <span aria-hidden="true" className="semi-wide text-sm tabular-nums text-graphite sm:pt-1.5">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <h3 className="semi-wide text-[length:var(--text-xl)] font-semibold leading-tight tracking-[-0.02em]">{d.title}</h3>
                      <p className="mt-3 max-w-[62ch] leading-relaxed">{d.body}</p>
                      {d.tradeoff && (
                        <p className="mt-4 max-w-[62ch] border-l-2 border-lilac pl-4 leading-relaxed text-graphite">
                          <span className="font-medium text-ink">Trade-off. </span>{d.tradeoff}
                        </p>
                      )}
                    </div>
                  </Up>
                ))}
              </ol>
            </Section>

            {cs.broke && (
              <Section title="What broke">
                {cs.broke.map((b) => (
                  <Up key={b.title}>
                    <h3 className="semi-wide text-[length:var(--text-xl)] font-semibold leading-tight tracking-[-0.02em]">{b.title}</h3>
                    <p className="mt-3 max-w-[62ch] leading-relaxed">{b.body}</p>
                  </Up>
                ))}
              </Section>
            )}

            {cs.limits && (
              <Section title="Where it would break today">
                <ul className="max-w-[62ch] space-y-4">
                  {cs.limits.map((t) => (
                    <Up as="li" key={t} className="relative pl-6 leading-relaxed before:absolute before:left-0 before:top-[0.7em] before:size-1.5 before:rounded-full before:bg-graphite before:content-['']">{t}</Up>
                  ))}
                </ul>
              </Section>
            )}

            <Section title="What I'd change">
              <ul className="max-w-[62ch] space-y-4">
                {cs.change.map((t) => (
                  <Up as="li" key={t} className="relative pl-6 leading-relaxed before:absolute before:left-0 before:top-[0.7em] before:size-1.5 before:rounded-full before:bg-violet before:content-['']">{t}</Up>
                ))}
              </ul>
            </Section>
          </div>

          {next && (
            <Link href={`/work/${next.slug}`} className="group mt-8 flex items-end justify-between gap-6 border-t border-line pt-10">
              <span>
                <span className="block text-sm text-graphite">Next case study</span>
                <span className="wide mt-2 block text-[length:var(--text-3xl)] font-semibold leading-none tracking-[-0.03em] transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-x-2">{next.title}</span>
              </span>
              <span aria-hidden="true" className="text-[length:var(--text-3xl)] transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-x-2">→</span>
            </Link>
          )}
        </article>
      </main>
      <Footer />
    </>
  );
}
