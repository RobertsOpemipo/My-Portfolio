export function SectionHeading({ kicker, title, intro, id }: { kicker: string; title: string; intro?: string; id: string }) {
  return (
    <header className="mb-10 max-w-3xl md:mb-14">
      <p className="mb-3 font-mono text-[length:var(--text-step--1)] uppercase tracking-[0.18em] text-accent-ink soft:font-body soft:normal-case soft:tracking-normal soft:text-muted">
        <span aria-hidden="true" className="soft:hidden">{"// "}</span>{kicker}
      </p>
      <h2 id={id} className="text-[length:var(--text-step-4)] font-semibold soft:text-[length:var(--text-step-3)]">{title}</h2>
      {intro && <p className="mt-4 max-w-[62ch] text-muted">{intro}</p>}
    </header>
  );
}
