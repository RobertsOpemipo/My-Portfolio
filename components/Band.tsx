import { profile } from "@/lib/profile";
import { VelocityMarquee } from "./motion/VelocityMarquee";

/** Two rows of the stack drifting in opposite directions; scroll speed pushes them along. */
export function Band() {
  const half = Math.ceil(profile.stack.length / 2);
  return (
    <section aria-label="Tools I work with" className="overflow-hidden pb-[var(--section-y)]">
      <VelocityMarquee items={profile.stack.slice(0, half)} className="wide text-[length:var(--text-3xl)] font-semibold leading-[1.1] tracking-[-0.03em]" />
      <VelocityMarquee items={profile.stack.slice(half)} reverse outline className="wide text-[length:var(--text-3xl)] font-semibold leading-[1.1] tracking-[-0.03em]" />
    </section>
  );
}
