"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { profile } from "@/lib/profile";
import { projects } from "@/lib/projects";
import { IconArrowUpRight, IconBall, IconCode, IconCross, IconMusic } from "./Icons";

const HeroCanvas = dynamic(() => import("./three/HeroCanvas"), { ssr: false });

/** Decide once, after idle, whether this device should get WebGL at all. */
function useShould3D() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
    if (nav.connection?.saveData) return;
    if (nav.deviceMemory !== undefined && nav.deviceMemory < 2) return;
    const c = document.createElement("canvas");
    if (!(c.getContext("webgl2") || c.getContext("webgl"))) return;
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    if (ric) ric(() => setOk(true), { timeout: 1500 });
    else setTimeout(() => setOk(true), 400);
  }, []);
  return ok;
}

const live = projects.filter((p) => p.live).length;
const stats = [
  { n: projects.length, l: "shipped builds" },
  { n: live, l: "live demos" },
  { n: 5, l: "languages in prod" },
];

export function Hero() {
  const show3D = useShould3D();
  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-hidden pt-20 md:pt-28 grace:grain court:grain">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden circuit:block grid-bg" />
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 left-1/2 size-[48rem] -translate-x-1/2 rounded-full opacity-30 blur-3xl"
        style={{ background: "radial-gradient(closest-side, var(--accent), transparent)" }} />

      <div className="container-x relative grid items-center gap-8 pb-12 md:min-h-[min(88svh,52rem)] md:grid-cols-12 md:gap-6 md:pb-20">
        {/* Copy */}
        <div className="relative z-10 md:col-span-7 studio:md:order-2 studio:md:col-span-6">
          <p className="mb-5 inline-flex items-center gap-2 rounded-control border border-line bg-elev/70 px-3 py-1.5 font-mono text-xs tracking-wide text-muted backdrop-blur">
            <span className="hidden grace:inline-flex items-center gap-2"><IconCross size={14} className="text-accent-ink" /> Soli Deo gloria · {profile.location}</span>
            <span className="hidden court:inline-flex items-center gap-2"><IconBall size={14} className="text-accent-ink" /> #23 · Starting five, every sprint</span>
            <span className="hidden studio:inline-flex items-center gap-2">
              <span aria-hidden="true" className="flex h-3 items-end gap-[2px]">
                {[0, 0.2, 0.4, 0.1].map((d) => <span key={d} className="eq-bar w-[3px] bg-accent" style={{ height: "100%", animationDelay: `${d}s` }} />)}
              </span>
              <IconMusic size={14} className="text-accent-ink" /> Now playing: my portfolio
            </span>
            <span className="hidden circuit:inline-flex items-center gap-2"><IconCode size={14} className="text-accent-ink" /> ~/opemipo $ whoami</span>
            <span className="sr-only">{profile.role} based in {profile.location}</span>
          </p>

          <h1 id="hero-title" className="text-[length:var(--text-step-5)] font-semibold">
            <span className="block text-muted text-[0.42em] font-medium tracking-normal normal-case mb-3">Hi, I&apos;m {profile.name}.</span>
            {profile.headline}
          </h1>
          <p className="mt-6 max-w-[56ch] text-[length:var(--text-step-1)] leading-relaxed text-muted">{profile.intro}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#work" className="group inline-flex min-h-12 items-center gap-2 rounded-control bg-accent px-6 font-semibold text-accent-fg shadow-e2 transition-transform duration-150 active:scale-[0.97]">
              See my work <IconArrowUpRight size={18} className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
            <a href="#contact" className="inline-flex min-h-12 items-center rounded-control border border-line bg-elev/60 px-6 font-semibold backdrop-blur transition-colors hover:border-accent">
              Get in touch
            </a>
          </div>

          <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-6">
            {stats.map((s) => (
              <div key={s.l} className="flex flex-col-reverse">
                <dt className="text-xs text-muted">{s.l}</dt>
                <dd className="font-display text-[length:var(--text-step-3)] font-semibold tabular-nums">{s.n}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Stage: fixed aspect box so the late-loading canvas can never shift layout */}
        <div className="relative order-first md:order-none md:col-span-5 studio:md:order-1 studio:md:col-span-6">
          <div className="relative mx-auto aspect-square w-full max-w-[min(34rem,40svh)] md:max-w-[34rem] overflow-hidden grace:rounded-t-full grace:border grace:border-line grace:bg-sunken/60 circuit:border circuit:border-line circuit:rounded-card">
            {/* CSS poster: shown instantly; also the permanent fallback when WebGL is off */}
            <div aria-hidden="true" className="absolute inset-0 grid place-items-center">
              <span className="block size-2/3 rounded-full opacity-60 blur-2xl" style={{ background: "radial-gradient(closest-side, var(--accent), transparent)" }} />
            </div>
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 hidden court:grid place-items-center font-display text-[min(28vw,16rem)] font-black leading-none text-fg/[0.06]">23</span>
            {show3D && <HeroCanvas />}
            <p className="pointer-events-none absolute bottom-3 left-1/2 hidden -translate-x-1/2 whitespace-nowrap font-mono text-[11px] uppercase tracking-widest text-muted court:block">Tap the ball</p>
          </div>
        </div>
      </div>
    </section>
  );
}
