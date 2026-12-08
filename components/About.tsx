import { profile } from "@/lib/profile";
import { SectionHeading } from "./SectionHeading";
import { Reveal } from "./Reveal";
import { IconBall, IconCode, IconCross, IconMusic } from "./Icons";

const icons = { faith: IconCross, music: IconMusic, ball: IconBall, tech: IconCode } as const;

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="section-y cv-auto border-y border-line bg-sunken/50 soft:border-0 soft:bg-transparent">
      <div className="container-x">
        <SectionHeading id="about-title" kicker="About" title="Faith, music and a good jump shot"
          intro="What I do off the keyboard shapes how I build on it." />

        {/* Bento: 1 col → 2 col (sm) → 4 col (lg); the verse spans the full row */}
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {profile.beyond.map((b, i) => {
            const I = icons[b.key as keyof typeof icons];
            return (
              <Reveal as="li" key={b.key} delay={i * 0.06} className="lift rounded-card border border-line bg-elev p-6 shadow-e1 soft:border-0 soft:bg-transparent soft:p-0 soft:shadow-none soft:pr-4">
                <span className="mb-5 grid size-12 place-items-center rounded-control bg-accent/15 text-accent-ink soft:mb-3 soft:size-auto soft:place-items-start soft:bg-transparent"><I size={22} /></span>
                <h3 className="text-[length:var(--text-step-1)] font-semibold">{b.title}</h3>
                <p className="mt-2 text-muted">{b.body}</p>
              </Reveal>
            );
          })}
          <Reveal as="li" className="relative overflow-hidden rounded-card bg-accent p-8 text-accent-fg sm:col-span-2 lg:col-span-4 md:p-12 soft:mt-10 soft:bg-sunken soft:text-fg soft:text-center">
            <figure>
              <blockquote className="font-display text-[length:var(--text-step-3)] font-medium leading-tight normal-case soft:mx-auto soft:max-w-[30ch] soft:text-[length:var(--text-step-2)] soft:font-normal soft:italic">
                &ldquo;{profile.verse.text}&rdquo;
              </blockquote>
              <figcaption className="mt-4 font-mono text-sm opacity-80 soft:font-body soft:text-muted soft:opacity-100">{profile.verse.ref}</figcaption>
            </figure>
          </Reveal>
        </ul>

        <div className="mt-16">
          <h3 className="mb-4 font-mono text-sm uppercase tracking-[0.18em] text-muted soft:font-body soft:normal-case soft:tracking-normal soft:text-fg">Tools I reach for</h3>
          {/* Duplicated track for a seamless loop; the copy is hidden from assistive tech */}
          <p className="hidden max-w-[70ch] leading-loose text-muted soft:block">{profile.stack.join(" · ")}</p>
          <div className="soft:hidden marquee relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
            <div className="marquee-track flex w-max gap-3">
              {[0, 1].map((dup) => (
                <ul key={dup} aria-hidden={dup === 1} className="flex gap-3">
                  {profile.stack.map((s) => (
                    <li key={s} className="whitespace-nowrap rounded-control border border-line bg-elev px-5 py-3 font-medium">{s}</li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
