"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { LoaderSignal } from "./three/Scenes";

const loadScenes = () => import("./three/Scenes");
// start fetching the 3D chunk the moment this module runs, not when React gets round to rendering it
if (typeof window !== "undefined" && document.documentElement.dataset.intro !== "seen") loadScenes();
const LoaderCanvas = dynamic(() => loadScenes().then((m) => m.LoaderCanvas), { ssr: false });

const KEY = "op-intro";
const MIN_MS = 1700;   // long enough to see him walk the bar
const MAX_MS = 6000;   // never hold anyone hostage on a slow network (counted from when the walk starts)
const WAIT_3D_MS = 5000; // how long the bar waits at 0% for the boy before falling back to the flat bar
const RATE = 0.7;      // max progress per second: keeps his stride readable

/**
 * First-visit intro. Progress follows real signals, eased so the boy walks rather than teleports:
 * The bar holds at 0% until the boy is on screen, so he is there from the first step.
 * Then: start → 35%, fonts ready → 65%, window load → 85%, min time → 100%.
 * Shown on the first visit only (localStorage); skipped entirely without JS (the pre-paint script marks it seen).
 */
export function Loader() {
  const [phase, setPhase] = useState<"run" | "exit" | "gone">("run");
  const [canvasReady, setCanvasReady] = useState(false);
  const [flat, setFlat] = useState(false);
  const signal = useRef<LoaderSignal>({ progress: 0, speed: 0, done: false }).current;
  const pctRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const target = useRef(0.35);
  const ready3d = useRef(false);

  useEffect(() => {
    if (document.documentElement.dataset.intro === "seen") { setPhase("gone"); return; }
    const html = document.documentElement;
    html.classList.add("intro-lock");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mounted = performance.now();
    const min = reduce ? 500 : MIN_MS;
    const probe = document.createElement("canvas");
    const hasGL = !!(probe.getContext("webgl2") || probe.getContext("webgl"));
    let raf = 0, last = mounted, finished = false, lastAnnounced = -1;
    let start = -1; // when the walk begins

    document.fonts?.ready.then(() => { target.current = Math.max(target.current, 0.65); });
    const onLoad = () => { target.current = Math.max(target.current, 0.85); };
    if (document.readyState === "complete") onLoad(); else window.addEventListener("load", onLoad, { once: true });

    const finish = () => {
      if (finished) return;
      finished = true;
      signal.done = true;
      signal.speed = 0;
      setTimeout(() => {
        setPhase("exit");
        try { localStorage.setItem(KEY, "1"); } catch {}
        setTimeout(() => {
          html.classList.remove("intro-lock");
          html.dataset.intro = "seen";
          setPhase("gone");
        }, 700);
      }, reduce ? 150 : 1050); // a hop and a short wave before the curtain lifts
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (start < 0) {
        // stall: wait for the boy (or give up on 3D after WAIT_3D_MS)
        if (ready3d.current || !hasGL || now - mounted > WAIT_3D_MS) start = now;
        else { raf = requestAnimationFrame(tick); return; }
      }
      const elapsed = now - start;
      if ((elapsed > min && target.current >= 0.85) || elapsed > MAX_MS) target.current = 1;
      const rate = reduce ? 4 : RATE;
      const before = signal.progress;
      signal.progress = Math.min(target.current, signal.progress + rate * dt);
      signal.speed = signal.done ? 0 : Math.min(1, (signal.progress - before) / (RATE * dt || 1));
      const pct = Math.round(signal.progress * 100);
      if (pctRef.current) pctRef.current.textContent = String(pct);
      if (barRef.current) barRef.current.style.transform = `scaleX(${signal.progress})`;
      if (boxRef.current && pct - lastAnnounced >= 10) { boxRef.current.setAttribute("aria-valuenow", String(pct)); lastAnnounced = pct; }
      if (signal.progress >= 1) finish();
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const giveUp = setTimeout(() => { if (!ready3d.current) setFlat(true); }, hasGL ? WAIT_3D_MS : 0);
    return () => { clearTimeout(giveUp); cancelAnimationFrame(raf); html.classList.remove("intro-lock"); };
  }, [signal]);

  if (phase === "gone") return null;

  return (
    <div
      ref={boxRef}
      className="intro fixed inset-0 z-[100] flex flex-col items-center justify-center bg-fog px-6"
      role="progressbar" aria-label="Loading the portfolio" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}
      style={{
        transform: phase === "exit" ? "translate3d(0,-100%,0)" : "none",
        transition: "transform 700ms cubic-bezier(0.76, 0, 0.24, 1)",
      }}
    >
      <div className="relative aspect-[3/1] w-[min(46rem,100%)]">
        <div className="absolute inset-0 transition-opacity duration-500" style={{ opacity: canvasReady ? 1 : 0 }}>
          <LoaderCanvas signal={signal} onReady={() => { ready3d.current = true; setCanvasReady(true); }} />
        </div>
        {/* flat bar: only when there's no WebGL, or the 3D took too long */}
        <div aria-hidden="true" className="absolute inset-x-[8%] top-[62%] h-1 overflow-hidden rounded-full bg-line transition-opacity duration-300"
          style={{ opacity: flat && !canvasReady ? 1 : 0 }}>
          <div ref={barRef} className="h-full origin-left bg-lilac" style={{ transform: "scaleX(0)" }} />
        </div>
      </div>
      <p className="mt-2 flex items-baseline gap-1 tabular-nums text-graphite">
        <span ref={pctRef} className="wide text-[length:var(--text-3xl)] font-semibold leading-none text-ink">0</span>
        <span className="text-lg">%</span>
      </p>
    </div>
  );
}
