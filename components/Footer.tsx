import { profile } from "@/lib/profile";
import { IconArrowUpRight } from "./Icons";

/** Big editorial footer (footer.design pattern): oversized wordmark, link columns, legal row. */
export function Footer() {
  const year = new Date().getFullYear();
  const cols = [
    { h: "Site", links: [["Work", "#work"], ["About", "#about"], ["Contact", "#contact"]] },
    { h: "Elsewhere", links: profile.socials.map((s) => [s.label, s.href]) },
    { h: "Live builds", links: [["TaskDeck", "https://news-central-task-website.vercel.app"], ["Apex Retail", "https://sme-tracker-beige.vercel.app"], ["CC Sound Team", "https://cc-sound-setup.vercel.app"]] },
  ];
  return (
    <footer className="relative overflow-hidden border-t border-line bg-sunken pt-16 soft:bg-transparent" style={{ paddingBottom: "max(2rem, env(safe-area-inset-bottom))" }}>
      <div className="container-x">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-[length:var(--text-step-3)] font-semibold leading-tight soft:text-[length:var(--text-step-2)] soft:font-normal">Have a project in mind?</p>
            <a href="#contact" className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-accent-ink underline-offset-4 hover:underline">
              Start a conversation <IconArrowUpRight size={18} />
            </a>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            {cols.map((c) => (
              <div key={c.h}>
                <h2 className="mb-3 font-mono text-xs uppercase tracking-[0.18em] text-muted normal-case">{c.h}</h2>
                <ul className="flex flex-col">
                  {c.links.map(([l, href]) => {
                    const ext = href.startsWith("http");
                    return (
                      <li key={href}>
                        <a href={href} {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                          className="inline-flex min-h-10 items-center text-fg/80 transition-colors hover:text-accent-ink">
                          {l}{ext && <span className="sr-only"> (opens in a new tab)</span>}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <p aria-hidden="true" className="soft:hidden mt-16 select-none whitespace-nowrap font-display text-[clamp(3rem,15vw,13rem)] font-black leading-[0.8] tracking-tighter text-fg/[0.07]">
          {profile.name.split(" ")[0]}.
        </p>

        <div className="mt-16 flex flex-col gap-2 border-t border-line pt-6 text-sm text-muted sm:flex-row sm:justify-between">
          <p>© {year} {profile.fullName}. Built with Next.js and Three.js, deployed on Vercel.</p>
          <p>{profile.verse.ref}</p>
        </div>
      </div>
    </footer>
  );
}
