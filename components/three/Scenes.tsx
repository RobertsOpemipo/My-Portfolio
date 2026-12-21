"use client";
/**
 * The places the boy appears: loader, hero, 404 and footer. All share one lazily loaded chunk (three + R3F).
 * Each scene: procedural geometry only, frame-rate-independent animation, transparent canvas,
 * DPR capped at 1.75, paused when its canvas is offscreen.
 */
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoundedBox } from "./RoundedBox";
import * as THREE from "three";
import { Boy, boyColors, makeCtrl, type BoyColors } from "./Boy";
import { Trail, dissolvable, makeTrailUniforms, particleMaterial, sampleParticles, surfaceArea } from "./Dissolve";
import { BOY_SCALE, BOY_SCALE_COMPACT, COMPACT_BELOW, DEPTH, EM, FIT, FOOTER_BOX, FOOTER_BOX_COMPACT, WORD, glyphs } from "./wordmark";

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

/* ── FOOTER: your name in 3D, and the boy sitting on the O waving goodbye ── */

function glyphGeometry(ch: string) {
  const g = glyphs.glyphs[ch as keyof typeof glyphs.glyphs];
  const sp = new THREE.ShapePath();
  const t = g.d.split(" ");
  let i = 0;
  const n = () => +t[i++];
  while (i < t.length) {
    switch (t[i++]) {
      case "M": sp.moveTo(n(), n()); break;
      case "L": sp.lineTo(n(), n()); break;
      case "Q": sp.quadraticCurveTo(n(), n(), n(), n()); break;
      case "C": sp.bezierCurveTo(n(), n(), n(), n(), n(), n()); break;
    }
  }
  const depth = DEPTH / EM;
  const geo = new THREE.ExtrudeGeometry(sp.toShapes(), {
    depth, curveSegments: 8, bevelEnabled: true, bevelThickness: 16, bevelSize: 9, bevelSegments: 3,
  });
  geo.translate(-g.a / 2, 0, -depth / 2); // pivot at the letter's centre, on the baseline
  geo.scale(EM, EM, EM);
  return geo;
}

/** Fits the word to the canvas width and looks at it from slightly above, so the letter tops read as 3D. */
function FitWord({ box }: { box: { bottom: number; top: number } }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const visW = WORD.width * FIT;
    const d = visW / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * (size.width / size.height));
    const cy = (box.top + box.bottom) / 2;
    const elev = THREE.MathUtils.degToRad(7);
    cam.position.set(0, cy + Math.sin(elev) * d, Math.cos(elev) * d);
    cam.lookAt(0, cy, 0);
    cam.updateProjectionMatrix();
  }, [camera, size, box]);
  return null;
}

export interface FooterSignal {
  /** Curtain progress, 0 (closed) → 1 (fully open). */
  p: number;
  /** Pointer in page pixels; null when it has left the window. */
  pointer: { x: number; y: number } | null;
}

/** Particles across the whole word; fewer on phones. Shared between letters by surface area. */
const PARTICLES = { full: 36000, compact: 14000 };

function FooterStage({ signal, reduce, rect }: { signal: FooterSignal; reduce: boolean; rect: () => DOMRect | undefined }) {
  const c = useColors();
  const { camera, size, gl } = useThree();
  const compact = size.width < COMPACT_BELOW;
  const boyScale = compact ? BOY_SCALE_COMPACT : BOY_SCALE;
  const geos = useMemo(() => [...glyphs.word].map(glyphGeometry), []);
  useEffect(() => () => geos.forEach((g) => g.dispose()), [geos]);

  // the cursor trail that breaks letters into particles; shared by every material below
  const trailU = useMemo(() => makeTrailUniforms(), []);
  const trail = useMemo(() => new Trail(trailU), [trailU]);

  // fronts in the text colour, sides a step lighter (or darker in dark mode) so the depth reads
  const mats = useMemo(() => {
    const ink = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim();
    const dark = document.documentElement.dataset.mode === "dark";
    return [
      dissolvable(new THREE.MeshStandardMaterial({ color: ink, roughness: 0.6 }), trailU),
      dissolvable(new THREE.MeshStandardMaterial({ color: dark ? "#7d828d" : "#5b6070", roughness: 0.5 }), trailU),
    ];
  }, [c, trailU]);
  useEffect(() => () => mats.forEach((m) => m.dispose()), [mats]);

  const dust = useMemo(() => {
    if (reduce) return null;
    const areas = geos.map(surfaceArea);
    const total = areas.reduce((a, b) => a + b, 0);
    const n = compact ? PARTICLES.compact : PARTICLES.full;
    return geos.map((g, i) => sampleParticles(g, Math.round((n * areas[i]) / total)));
  }, [geos, compact, reduce]);
  useEffect(() => () => dust?.forEach((g) => g.dispose()), [dust]);
  const dustMat = useMemo(() => {
    const ink = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim();
    return particleMaterial(trailU, ink, c.lilac);
  }, [c, trailU]);
  useEffect(() => () => dustMat.dispose(), [dustMat]);

  const word = useRef<THREE.Group>(null);
  const letters = useRef<(THREE.Group | null)[]>([]);
  const seat = useRef<THREE.Group>(null);
  const ctrl = useMemo(() => ({ ...makeCtrl("idle"), sit: true, follow: true, look: { x: 0, y: 0 } }), []);
  const st = useRef({ t: 0, waveUntil: 0, armed: true, nextNear: 0, sweep: -1 });
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const ndc = useMemo(() => new THREE.Vector2(), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), []);
  // phones can't hover, so the first time the footer opens a sweep runs across the word by itself
  const touch = useMemo(() => !matchMedia("(hover: hover) and (pointer: fine)").matches, []);

  // he sits on the top of the O, at its front edge
  const oX = WORD.xs[0];
  const oTop = 738 * EM;

  useEffect(() => {
    const wave = () => { st.current.waveUntil = st.current.t + 1.8; };
    window.addEventListener("boy:wave", wave);
    return () => window.removeEventListener("boy:wave", wave);
  }, []);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30);
    const s = st.current;
    s.t += dt;
    const p = reduce ? 1 : signal.p;
    const r = rect();
    const ptr = signal.pointer;
    dustMat.uniforms.uScale.value = gl.domElement.height / 2;

    // pointer in canvas NDC (can be outside -1..1 when the cursor is elsewhere on the page)
    let onWord: THREE.Vector3 | null = null;
    if (r && ptr) {
      ndc.set(((ptr.x - r.left) / r.width) * 2 - 1, -((ptr.y - r.top) / r.height) * 2 + 1);
      ctrl.look!.x = THREE.MathUtils.clamp(ndc.x + 0.7, -1.5, 1.5); // relative to the boy, who sits at the left
      ctrl.look!.y = THREE.MathUtils.clamp(ndc.y - 0.3, -1.5, 1.5);
      if (Math.abs(ndc.x) <= 1 && Math.abs(ndc.y) <= 1 && p > 0.9) {
        ray.setFromCamera(ndc, camera);
        onWord = ray.ray.intersectPlane(plane, hit);
      }
    }
    // the automatic sweep for touch screens: right to left along the middle of the word
    if (s.sweep >= 0) {
      s.sweep += dt / 1.8;
      if (s.sweep > 1) s.sweep = -1;
      else onWord = hit.set(THREE.MathUtils.lerp(WORD.width / 2, -WORD.width / 2, s.sweep), 0.3 + Math.sin(s.sweep * 9) * 0.12, 0);
    }
    if (!reduce) { trail.feed(onWord); trail.update(dt); }

    // the word turns a little toward the pointer, so its depth shows
    if (word.current) {
      const tx = reduce || !ptr ? 0 : THREE.MathUtils.clamp(ndc.x, -1.2, 1.2) * 0.06;
      const ty = reduce || !ptr ? 0 : THREE.MathUtils.clamp(-ndc.y, -1.2, 1.2) * 0.05;
      word.current.rotation.y = THREE.MathUtils.damp(word.current.rotation.y, tx, 3, dt);
      word.current.rotation.x = THREE.MathUtils.damp(word.current.rotation.x, ty, 3, dt);
    }

    // letters rise from the centre out as the curtain opens
    letters.current.forEach((m, i) => {
      if (!m) return;
      const rise = (1 - p) * (0.75 + Math.abs(i - 3) * 0.14);
      m.position.y = THREE.MathUtils.damp(m.position.y, -rise, 14, dt);
    });
    // the boy rides along on the O
    if (seat.current && letters.current[0]) seat.current.position.y = letters.current[0].position.y + oTop;

    // say bye each time the footer opens fully, and again when the pointer comes near him
    if (p > 0.97 && s.armed) {
      s.armed = false;
      s.waveUntil = s.t + 2.2;
      if (touch && !reduce) s.sweep = 0;
    }
    if (p < 0.5) s.armed = true;
    if (r && ptr && seat.current && s.t > s.nextNear) {
      seat.current.getWorldPosition(tmp).project(camera);
      const bx = r.left + ((tmp.x + 1) / 2) * r.width, by = r.top + ((1 - tmp.y) / 2) * r.height;
      if (Math.hypot(ptr.x - bx, ptr.y - by) < Math.max(70, r.width * 0.06)) { s.waveUntil = s.t + 1.6; s.nextNear = s.t + 4; }
    }
    ctrl.mode = !reduce && s.t < s.waveUntil ? "wave" : "idle";
  });

  return (
    <>
      <FitWord box={compact ? FOOTER_BOX_COMPACT : FOOTER_BOX} />
      <Lights />
      <group ref={word}>
        {geos.map((g, i) => (
          <group key={i} ref={(m) => { letters.current[i] = m; }} position={[WORD.xs[i], reduce ? 0 : -1, 0]}>
            <mesh geometry={g} material={mats} />
            {dust && <points geometry={dust[i]} material={dustMat} frustumCulled={false} />}
          </group>
        ))}
        <group ref={seat} position={[oX - 0.02, reduce ? oTop : oTop - 1, DEPTH / 2 + 0.03 + boyScale * 0.04]}>
          <group position={[0, -0.88 * boyScale + 0.01, 0]} rotation={[0, 0.15, 0]} scale={boyScale}>
            <Boy ctrl={ctrl} colors={c} />
          </group>
        </group>
      </group>
    </>
  );
}

export function FooterCanvas({ signal, active, onReady }: { signal: FooterSignal; active: boolean; onReady: () => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const reduce = usePrefersReducedMotion();
  // with reduced motion: render until the pose settles, then hold a still frame
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (!reduce) return;
    const id = setTimeout(() => setSettled(true), 1500);
    return () => clearTimeout(id);
  }, [reduce]);
  const rect = useMemo(() => () => wrap.current?.getBoundingClientRect(), []);
  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas dpr={[1, 1.75]} gl={glProps} camera={{ fov: 20, near: 0.1, far: 100 }}
        frameloop={!active ? "never" : reduce && settled ? "demand" : "always"}
        onCreated={() => requestAnimationFrame(onReady)}>
        <FooterStage signal={signal} reduce={reduce} rect={rect} />
      </Canvas>
    </div>
  );
}
