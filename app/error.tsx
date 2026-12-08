"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="container-x grid min-h-[80dvh] place-items-center text-center">
      <div>
        <h1 className="text-[length:var(--text-step-3)] font-semibold">Something went wrong on my side</h1>
        <p className="mt-3 text-muted">Try again. If it keeps happening, the projects are also on GitHub.</p>
        <button onClick={reset} className="mt-8 inline-flex min-h-12 items-center rounded-control bg-accent px-6 font-semibold text-accent-fg">Try again</button>
      </div>
    </main>
  );
}
