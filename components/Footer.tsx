import { profile } from "@/lib/profile";

export function Footer() {
  return (
    <footer className="shell flex flex-col gap-4 border-t border-line py-8 text-sm text-graphite sm:flex-row sm:items-center sm:justify-between"
      style={{ paddingBottom: "max(2rem, env(safe-area-inset-bottom))" }}>
      <p>© {new Date().getFullYear()} {profile.fullName}</p>
      <ul className="flex gap-6">
        <li><a className="inline-flex min-h-11 items-center hover:text-ink" href={profile.github} target="_blank" rel="noopener noreferrer"><span className="link">GitHub</span></a></li>
        <li><a className="inline-flex min-h-11 items-center hover:text-ink" href={`mailto:${profile.email}`}><span className="link">Email</span></a></li>
        <li><a className="inline-flex min-h-11 items-center hover:text-ink" href="#top"><span className="link">Back to top</span></a></li>
      </ul>
    </footer>
  );
}
