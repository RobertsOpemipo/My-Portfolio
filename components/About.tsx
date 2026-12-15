import { profile } from "@/lib/profile";
import { Rise, Up } from "./motion/Text";
import { ScrollWords } from "./motion/ScrollWords";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="shell pb-[var(--section-y)]">
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-4">
          <Rise as="h2" id="about-title" text="How I work" className="wide block text-[length:var(--text-3xl)] font-semibold leading-none tracking-[-0.03em] md:sticky md:top-28" />
        </div>
        <div className="md:col-span-6 md:col-start-6">
          {profile.approach.map((t) => (
            <ScrollWords key={t} text={t} className="mb-5 max-w-[60ch] text-[length:var(--text-lg)] leading-[1.5]" />
          ))}
          <Up as="p" className="text-graphite">{profile.offline}</Up>
        </div>
      </div>
    </section>
  );
}
