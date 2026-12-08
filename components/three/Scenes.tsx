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

/* ── soft contact shadow (a radial-gradient sprite, no shadow maps) ── */
function useShadowTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, "rgba(0,0,0,0.38)");
    grd.addColorStop(0.5, "rgba(0,0,0,0.14)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
}
const Shadow = ({ r = 0.6, ...props }: { r?: number } & React.ComponentProps<"mesh">) => {
  const tex = useShadowTexture();
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} {...props}>
      <planeGeometry args={[r * 2, r * 1.2]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} />
    </mesh>
  );
};

/* ── LOADER: the boy walks along the bar as it fills ──── */
export interface LoaderSignal { progress: number; speed: number; done: boolean }

/** Little puffs kicked up at each footstep. Fixed pool, no allocation per frame. */
function useDust(count = 10) {
  const group = useRef<THREE.Group>(null);
  const life = useRef(new Float32Array(count));
  const next = useRef(0);
  const spawn = (x: number, y: number) => {
    const g = group.current;
    if (!g) return;
    const i = next.current++ % count;
    const m = g.children[i];
    m.position.set(x + (Math.random() - 0.5) * 0.08, y, (Math.random() - 0.5) * 0.15);
    life.current[i] = 1;
  };
  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    g.children.forEach((m, i) => {
      const l = (life.current[i] = Math.max(0, life.current[i] - dt * 1.9));
      const mesh = m as THREE.Mesh;
      mesh.visible = l > 0;
      const k = 1 - l;
      mesh.scale.setScalar(0.03 + k * 0.09);
      mesh.position.y += dt * 0.18 * l;
      (mesh.material as THREE.MeshBasicMaterial).opacity = l * 0.55;
    });
  });
  return { group, spawn, count };
}

function LoaderStage({ signal, onReady }: { signal: LoaderSignal; onReady: () => void }) {
  const frames = useRef(0);
  const c = useColors();
  const reduce = usePrefersReducedMotion();
  const ctrl = useMemo(() => makeCtrl("walk"), []);
  const walker = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const fill = useRef<THREE.Mesh>(null);
  const doneAt = useRef(-1);
  const dust = useDust();
  const LEN = 6;

  useEffect(() => {
    ctrl.onStep = () => { if (walker.current && !reduce) dust.spawn(walker.current.position.x - 0.08, 0.03); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctrl, reduce]);

  useFrame((state, dt) => {
    // report ready only after a few real frames: shaders compiled, boy visibly standing at the start
    if (++frames.current === 3) onReady();
    const p = signal.progress;
    const t = state.clock.elapsedTime;
    if (signal.done && doneAt.current < 0) doneAt.current = t;
    // arrive → little hop → wave
    ctrl.mode = signal.done ? (!reduce && t - doneAt.current < 0.5 ? "cheer" : "wave") : reduce ? "idle" : "walk";
    ctrl.speed = signal.speed;
    const x = -LEN / 2 + LEN * p;
    if (walker.current) {
      walker.current.position.x = x;
      const target = signal.done ? 0.25 : Math.PI / 2 - 0.45;
      walker.current.rotation.y = THREE.MathUtils.damp(walker.current.rotation.y, target, 7, Math.min(dt, 1 / 30));
    }
    if (shadow.current) shadow.current.position.x = x;
    if (fill.current) {
      fill.current.scale.x = Math.max(p, 0.0001);
      fill.current.position.x = -LEN / 2 + (LEN * p) / 2;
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
      <Shadow ref={shadow} r={0.32} position={[-LEN / 2, 0.012, 0]} />
      <group ref={dust.group}>
        {Array.from({ length: dust.count }, (_, i) => (
          <mesh key={i} visible={false}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshBasicMaterial color={c.line} transparent depthWrite={false} />
          </mesh>
        ))}
      </group>
      <group ref={walker} position={[-LEN / 2, 0.005, 0]} rotation={[0, Math.PI / 2 - 0.45, 0]} scale={0.6}>
        <Boy ctrl={ctrl} colors={c} />
      </group>
    </>
  );
}

export function LoaderCanvas({ signal, onReady }: { signal: LoaderSignal; onReady: () => void }) {
  return (
    <Canvas dpr={[1, 1.75]} gl={glProps} camera={{ position: [0, 1.25, 5.6], fov: 30 }}
>
      <LoaderStage signal={signal} onReady={onReady} />
    </Canvas>
  );
}

/* ── HERO: he walks in from the right and stops at the end of your name ── */
/** Where the boy stands, as a fraction of the canvas width (the slot after the name). */
export const HERO_HOME = 0.093;

/** Shift the frustum sideways (filmOffset) so x = 0 lands at HERO_HOME without turning the camera. */
function FrameHome() {
  const { camera, size } = useThree();
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    const filmW = cam.filmGauge * Math.min(aspect, 1);
    const nearW = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * aspect;
    cam.filmOffset = (0.5 - HERO_HOME) * nearW * filmW;
    cam.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

function HeroStage({ animate, look }: { animate: boolean; look: { x: number; y: number } }) {
  const c = useColors();
  const ctrl = useMemo(() => ({ ...makeCtrl(animate ? "walk" : "idle"), follow: true, look }), [animate, look]);
  const body = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const { size, camera } = useThree();
  const st = useRef({ t: 0, waveUntil: animate ? 0 : 1.6, arrived: !animate });

  // the walk starts just past the right edge of the canvas
  const startX = useMemo(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const visW = 2 * cam.position.z * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * (size.width / size.height);
    return visW * (1 - HERO_HOME) + 0.6;
  }, [size, camera]);
  const WALK = 2.6;

  useEffect(() => {
    const wave = () => { st.current.waveUntil = st.current.t + 1.4; };
    window.addEventListener("boy:wave", wave);
    return () => window.removeEventListener("boy:wave", wave);
  }, []);

  useFrame((_, dt) => {
    const s = st.current;
    s.t += Math.min(dt, 1 / 30);
    const g = body.current;
    if (!g) return;
    if (!s.arrived) {
      const k = Math.min(s.t / WALK, 1);
      const e = 1 - (1 - k) ** 3; // ease-out: he slows as he arrives
      g.position.x = startX * (1 - e);
      ctrl.mode = "walk";
      ctrl.speed = Math.min(1, 3 * (1 - k) ** 2 + 0.15) * (k < 1 ? 1 : 0);
      g.rotation.y = -Math.PI / 2 + 0.25;
      if (k >= 1) { s.arrived = true; s.waveUntil = s.t + 1.6; }
    } else {
      g.position.x = 0;
      g.rotation.y = THREE.MathUtils.damp(g.rotation.y, -0.3, 6, dt);
      ctrl.mode = s.t < s.waveUntil ? "wave" : "idle";
    }
    ctrl.follow = s.arrived;
    if (shadow.current) shadow.current.position.x = g.position.x;
  });

  return (
    <>
      <FrameHome />
      <LookAt y={1.5} />
      <Lights />
      <Shadow ref={shadow} r={0.55} position={[animate ? startX : 0, -0.1, 0]} />
      <group ref={body} position={[animate ? startX : 0, -0.12, 0]} rotation={[0, animate ? -Math.PI / 2 : -0.3, 0]}>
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
  const look = useMemo(() => ({ x: 0, y: 0 }), []);

  // he watches the cursor anywhere on the page, not only over his canvas
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const r = wrap.current?.getBoundingClientRect();
      if (!r) return;
      const bx = r.left + r.width * HERO_HOME, by = r.top + r.height * 0.3;
      look.x = (e.clientX - bx) / (innerWidth / 2);
      look.y = -(e.clientY - by) / (innerHeight / 2);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [look]);

  return (
    <div ref={wrap} className="pointer-events-none absolute inset-0 transition-opacity duration-500" style={{ opacity: ready ? 1 : 0 }}>
      <Canvas dpr={[1, 1.75]} gl={glProps} camera={{ position: [0, 1.5, 6.4], fov: 30 }}
        frameloop={!on ? "never" : reduce ? "demand" : "always"}
        onCreated={() => requestAnimationFrame(() => setReady(true))}>
        <HeroStage animate={!reduce} look={look} />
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
