"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { profile } from "@/lib/profile";
import { Blur, Rise, Roll, Rule, Up } from "./motion/Text";
import { RotatingWord } from "./motion/RotatingWord";

const HeroCanvas = dynamic(() => import("./three/Scenes").then((m) => m.HeroCanvas), { ssr: false });

/** Mount the hero boy only once the intro has finished (one WebGL context at a time). */
function useIntroDone() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    const html = document.documentElement;
    const check = () => { if (html.dataset.intro === "seen") setDone(true); };
    check();
    const mo = new MutationObserver(check);
    mo.observe(html, { attributes: true, attributeFilter: ["data-intro"] });
    return () => mo.disconnect();
  }, []);
  return done;
}

function useWebGL() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (nav.connection?.saveData) return;
    const c = document.createElement("canvas");
    setOk(!!(c.getContext("webgl2") || c.getContext("webgl")));
  }, []);
  return ok;
}

const waveBoy = () => window.dispatchEvent(new Event("boy:wave"));

export function Hero() {
  const done = useIntroDone();
  const gl = useWebGL();
  return (
    <section id="top" aria-labelledby="hero-title" className="shell overflow-x-clip pb-[var(--section-y)] pt-28 md:pt-36">
      <h1 id="hero-title" onPointerEnter={waveBoy} onClick={waveBoy}>
        <Rise text={`${profile.first} ${profile.last}`} lines={[profile.first, profile.last]} trigger="intro"
          className="wide block text-[length:var(--text-display)] font-semibold leading-[0.84] tracking-[-0.045em]"
          after={
            /* the boy's spot: sized in em so he scales with the name; his canvas runs off to the right so he can walk in */
            <span aria-hidden="true" className="relative ml-[0.03em] inline-block h-[0.72em] w-[0.5em] align-baseline">
              <span className="absolute -bottom-[0.035em] left-[-0.03em] h-[1.05em] w-[3em]">
                {done && gl && <HeroCanvas />}
              </span>
            </span>
          } />
      </h1>

      <Rule trigger="intro" delay={500} className="mt-14 md:mt-20" />
      <div className="grid gap-8 pt-8 md:grid-cols-12">
        <p className="semi-wide text-[1.375rem] font-medium leading-[1.25] md:col-span-5 md:text-[length:var(--text-xl)]">
          <Up as="span" trigger="intro" delay={550} className="block">
            Full-stack engineer in {profile.location}, building{" "}
            <RotatingWord words={["web apps", "back ends", "3D interfaces", "mobile apps"]} className="text-violet" />{" "}
            end to end.
          </Up>
        </p>
        <div className="md:col-span-6 md:col-start-7">
          <Blur text={profile.intro} trigger="intro" delay={650} className="max-w-[60ch] text-graphite" />
          <Up trigger="intro" delay={900} as="p" className="mt-4">{profile.availability}</Up>
          <Up trigger="intro" delay={1000} className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
            <a href={`mailto:${profile.email}`}
              className="roll-host inline-flex min-h-12 items-center rounded-full bg-ink px-6 font-medium text-fog transition-transform duration-150 active:scale-[0.97]">
              <Roll text="Email me" />
            </a>
            <a href={profile.github} target="_blank" rel="noopener noreferrer" className="roll-host inline-flex min-h-11 items-center font-medium">
              <Roll text="GitHub" /><span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="roll-host inline-flex min-h-11 items-center font-medium">
              <Roll text="LinkedIn" /><span className="sr-only"> (opens in a new tab)</span>
            </a>
          </Up>
        </div>
      </div>
    </section>
  );
}
