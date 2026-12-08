import Link from "next/link";
import type { Metadata } from "next";
import { LostScene } from "@/components/LostScene";
import { ModeToggle } from "@/components/ModeToggle";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="shell flex min-h-[100dvh] flex-col justify-center py-16">
      <div className="absolute right-[var(--gutter)] top-4"><ModeToggle /></div>
      <p aria-hidden="true" className="wide text-[length:var(--text-display)] font-semibold leading-[0.8] tracking-[-0.05em] text-line">404</p>
      <div aria-hidden="true" className="relative -mt-[6vw] aspect-[3/1] w-full max-w-[46rem]">
        <LostScene />
      </div>
      <h1 className="semi-wide mt-6 text-[length:var(--text-2xl)] font-semibold tracking-[-0.02em]">This page doesn&apos;t exist</h1>
      <p className="mt-3 max-w-[48ch] text-graphite">The link may be out of date, or the address has a typo. Everything I&apos;ve built is on the homepage.</p>
      <Link href="/" className="mt-8 inline-flex min-h-12 w-fit items-center rounded-full bg-ink px-6 font-medium text-fog active:scale-[0.97]">
        Go to the homepage
      </Link>
    </main>
  );
}
