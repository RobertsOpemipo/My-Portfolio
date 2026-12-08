import { profile } from "@/lib/profile";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="cv-auto shell pb-[var(--section-y)]">
      <div className="grid gap-10 md:grid-cols-12">
        <h2 id="about-title" className="wide text-[length:var(--text-3xl)] font-semibold leading-none tracking-[-0.03em] md:col-span-4">
          How I work
        </h2>
        <div className="md:col-span-6 md:col-start-6">
          {profile.approach.map((t) => (
            <p key={t} className="mb-5 max-w-[60ch] text-[length:var(--text-lg)] leading-[1.5]">{t}</p>
          ))}
          <p className="text-graphite">{profile.offline}</p>

          <h3 className="semi-wide mt-14 font-semibold">Tools I use most</h3>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-graphite sm:grid-cols-4">
            {profile.stack.map((s) => <li key={s}>{s}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}
