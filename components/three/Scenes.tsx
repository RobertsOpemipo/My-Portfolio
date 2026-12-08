"use client";
/**
 * The three places the boy appears. All share one lazily loaded chunk (three + R3F + drei).
 * Each scene: procedural geometry only, frame-rate-independent animation, transparent canvas,
 * DPR capped at 1.75, paused when its canvas is offscreen.
 */
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { Boy, boyColors, makeCtrl, type BoyColors } from "./Boy";

/* ── shared ────────────────────────────────────────────── */
function useMode() {
  return useSyncExternalStore(
    (cb) => {
      const mo = new MutationObserver(cb);
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
      return () => mo.disconnect();
    },
    () => document.documentElement.dataset.mode ?? "light",
    () => "light",
  );
}
function useColors(): BoyColors & { line: string; lilac: string } {
  const mode = useMode();
  return useMemo(() => {
    const cs = getComputedStyle(document.documentElement);
    return { ...boyColors(), line: cs.getPropertyValue("--line").trim(), lilac: cs.getPropertyValue("--lilac").trim() };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);
}
function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (cb) => { const m = matchMedia("(prefers-reduced-motion: reduce)"); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}
function Lights() {
  return (
    <>
      <hemisphereLight args={["#ffffff", "#8a8f99", 1.6]} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} />
      <directionalLight position={[-4, 2, -3]} intensity={0.4} />
    </>
  );
}
function LookAt({ y }: { y: number }) {
  const { camera } = useThree();
  useEffect(() => { camera.lookAt(0, y, 0); }, [camera, y]);
  return null;
}
const glProps = { antialias: true, alpha: true, powerPreference: "default" as const };

/* ── LOADER: the boy walks along the bar as it fills ──── */
export interface LoaderSignal { progress: number; speed: number; done: boolean }

function LoaderStage({ signal }: { signal: LoaderSignal }) {
  const c = useColors();
  const reduce = usePrefersReducedMotion();
  const ctrl = useMemo(() => makeCtrl("walk"), []);
  const walker = useRef<THREE.Group>(null);
  const fill = useRef<THREE.Mesh>(null);
  const LEN = 6;

  useFrame(() => {
    const p = signal.progress;
    ctrl.mode = signal.done ? "wave" : reduce ? "idle" : "walk";
    ctrl.speed = signal.speed;
    if (walker.current) walker.current.position.x = -LEN / 2 + LEN * p;
    if (fill.current) {
      fill.current.scale.x = Math.max(p, 0.0001);
      fill.current.position.x = -LEN / 2 + (LEN * p) / 2;
    }
    // once he arrives, turn to face the visitor
    if (walker.current) {
      const target = signal.done ? 0.25 : Math.PI / 2 - 0.45;
      walker.current.rotation.y = THREE.MathUtils.lerp(walker.current.rotation.y, target, 0.12);
    }
  });

  return (
    <>
      <LookAt y={0.55} />
      <Lights />
      <RoundedBox args={[LEN, 0.09, 0.34]} radius={0.04} smoothness={4} position={[0, -0.045, 0]}>
        <meshStandardMaterial color={c.line} roughness={0.9} />
      </RoundedBox>
      <mesh ref={fill} position={[-LEN / 2, -0.04, 0]}>
        <boxGeometry args={[LEN, 0.1, 0.36]} />
        <meshStandardMaterial color={c.lilac} roughness={0.7} />
      </mesh>
      <group ref={walker} position={[-LEN / 2, 0.005, 0]} rotation={[0, Math.PI / 2 - 0.45, 0]} scale={0.6}>
        <Boy ctrl={ctrl} colors={c} />
      </group>
    </>
  );
}

export function LoaderCanvas({ signal, onReady }: { signal: LoaderSignal; onReady: () => void }) {
  return (
    <Canvas dpr={[1, 1.75]} gl={glProps} camera={{ position: [0, 1.25, 5.6], fov: 30 }}
      onCreated={() => requestAnimationFrame(onReady)}>
      <LoaderStage signal={signal} />
    </Canvas>
  );
}

/* ── HERO: he stands at the end of your name ───────────── */
function HeroStage({ animate }: { animate: boolean }) {
  const c = useColors();
  const ctrl = useMemo(() => ({ ...makeCtrl("idle"), follow: true }), []);
  const waveUntil = useRef(0);
  const clock = useRef(0);
  useFrame((_, dt) => {
    clock.current += dt;
    ctrl.mode = clock.current < waveUntil.current ? "wave" : "idle";
  });
  useEffect(() => { waveUntil.current = 1.6; }, []); // greets once when he appears
  return (
    <>
      <LookAt y={1.5} />
      <Lights />
      <group position={[0, -0.12, 0]} rotation={[0, -0.3, 0]}
        onPointerEnter={() => { waveUntil.current = clock.current + 1.4; }}
        onClick={() => { waveUntil.current = clock.current + 1.4; }}>
        <Boy ctrl={ctrl} colors={c} animate={animate} />
      </group>
    </>
  );
}

function useOnScreen(ref: React.RefObject<HTMLElement | null>) {
  const [on, setOn] = useState(true);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: "80px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref]);
  return on;
}

export function HeroCanvas() {
  const wrap = useRef<HTMLDivElement>(null);
  const on = useOnScreen(wrap);
  const reduce = usePrefersReducedMotion();
  const [ready, setReady] = useState(false);
  return (
    <div ref={wrap} className="absolute inset-0 transition-opacity duration-700" style={{ opacity: ready ? 1 : 0 }}>
      <Canvas dpr={[1, 1.75]} gl={glProps} camera={{ position: [0, 1.5, 6.4], fov: 30 }}
        frameloop={!on ? "never" : reduce ? "demand" : "always"}
        style={{ touchAction: "pan-y" }}
        onCreated={() => requestAnimationFrame(() => setReady(true))}>
        <HeroStage animate={!reduce} />
      </Canvas>
    </div>
  );
}

/* ── 404: the bar breaks off and he's looking for the rest ── */
function LostStage() {
  const c = useColors();
  const reduce = usePrefersReducedMotion();
  const ctrl = useMemo(() => makeCtrl("lost"), []);
  const crumbs = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!crumbs.current || reduce) return;
    crumbs.current.children.forEach((m, i) => {
      m.position.y = -0.35 - i * 0.22 + Math.sin(state.clock.elapsedTime * 1.2 + i) * 0.04;
      m.rotation.z += 0.003 * (i + 1);
    });
  });
  return (
    <>
      <LookAt y={0.45} />
      <Lights />
      <RoundedBox args={[4.4, 0.09, 0.34]} radius={0.04} smoothness={4} position={[-1.9, -0.045, 0]}>
        <meshStandardMaterial color={c.lilac} roughness={0.7} />
      </RoundedBox>
      <group ref={crumbs}>
        {[[0.6, 0.2], [0.95, 0.15], [1.3, 0.11]].map(([x, s], i) => (
          <mesh key={i} position={[x, -0.35 - i * 0.22, 0]} rotation={[0.4, 0.3, i]}>
            <boxGeometry args={[s, s * 0.6, s]} />
            <meshStandardMaterial color={c.lilac} roughness={0.7} />
          </mesh>
        ))}
      </group>
      <group position={[0.02, 0.005, 0]} rotation={[0, 0.55, 0]} scale={0.6}>
        <Boy ctrl={ctrl} colors={c} animate={!reduce} />
      </group>
    </>
  );
}

export function LostCanvas() {
  const [ready, setReady] = useState(false);
  return (
    <div className="absolute inset-0 transition-opacity duration-700" style={{ opacity: ready ? 1 : 0 }}>
      <Canvas dpr={[1, 1.75]} gl={glProps} camera={{ position: [0, 1.1, 5.2], fov: 30 }}
        onCreated={() => requestAnimationFrame(() => setReady(true))}>
        <LostStage />
      </Canvas>
    </div>
  );
}
