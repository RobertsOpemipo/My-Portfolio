"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="shell flex min-h-[100dvh] flex-col justify-center">
      <h1 className="semi-wide text-[length:var(--text-2xl)] font-semibold">This page failed to load</h1>
      <p className="mt-3 max-w-[48ch] text-graphite">Reload to try again. If it keeps failing, my projects are also on GitHub.</p>
      <button onClick={reset} className="mt-8 inline-flex min-h-12 w-fit items-center rounded-full bg-ink px-6 font-medium text-fog">Reload the page</button>
    </main>
  );
}
