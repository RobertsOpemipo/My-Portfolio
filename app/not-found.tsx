import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container-x grid min-h-[80dvh] place-items-center text-center">
      <div>
        <p className="font-mono text-sm text-accent-ink">404 · Air ball</p>
        <h1 className="mt-3 text-[length:var(--text-step-4)] font-semibold">This page isn&apos;t on the roster</h1>
        <p className="mt-3 text-muted">The link may be old, or the page has moved.</p>
        <Link href="/" className="mt-8 inline-flex min-h-12 items-center rounded-control bg-accent px-6 font-semibold text-accent-fg">Back to home</Link>
      </div>
    </main>
  );
}
