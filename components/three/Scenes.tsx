"use client";
/**
 * The four hero scenes. Loaded with next/dynamic (ssr: false) only after the page is idle,
 * so three.js (~150 kB gz) never blocks LCP. Every scene:
 *  - uses only procedural geometry (no model or HDR downloads),
 *  - animates in useFrame with delta-time (frame-rate independent),
 *  - reads pointer via state.pointer (never captures touch, so mobile scrolling is untouched).
 */
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer, RoundedBox, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import type { ThemeId } from "@/lib/themes";

export interface SceneColors { primary: string; secondary: string; glow: string; bg: string }
interface SceneProps { colors: SceneColors; animate: boolean }

/* ── helpers ───────────────────────────────────────────── */
function useParallax(ref: React.RefObject<THREE.Object3D | null>, strength = 0.35, animate = true) {
  useFrame((state, dt) => {
    if (!ref.current || !animate) return;
    const k = 1 - Math.exp(-4 * dt); // critically-damped follow, fps independent
    ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, -state.pointer.y * strength, k);
    ref.current.rotation.y = THREE.MathUtils.lerp(ref.current.rotation.y, state.pointer.x * strength, k);
  });
}

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/* ── SOFT: one matte clay cross, slow and quiet ────────── */
function SoftScene({ colors, animate }: SceneProps) {
  const obj = useRef<THREE.Group>(null);
  useFrame((state, dt) => {
    if (!obj.current || !animate) return;
    obj.current.rotation.y += dt * 0.18; // one turn ≈ 35s
    const k = 1 - Math.exp(-2 * dt);
    obj.current.rotation.x = THREE.MathUtils.lerp(obj.current.rotation.x, -state.pointer.y * 0.12, k);
  });
  const clay = <meshStandardMaterial color={colors.primary} roughness={0.92} metalness={0} />;
  return (
    <group position={[0, 0.15, 0]}>
      <Float speed={animate ? 0.8 : 0} rotationIntensity={0.08} floatIntensity={0.35} floatingRange={[-0.06, 0.06]}>
        <group ref={obj} rotation={[0, -0.5, 0]}>
          <RoundedBox args={[0.42, 2.3, 0.42]} radius={0.16} smoothness={6} castShadow>{clay}</RoundedBox>
          <RoundedBox args={[1.45, 0.42, 0.42]} radius={0.16} smoothness={6} position={[0, 0.42, 0]} castShadow>{clay}</RoundedBox>
        </group>
      </Float>
      <ContactShadows position={[0, -1.55, 0]} opacity={0.22} scale={5} blur={3} far={2.5} color="#2b2926" frames={animate ? Infinity : 1} />
      <hemisphereLight args={["#ffffff", colors.bg, 1.1]} />
      <directionalLight position={[3, 4, 5]} intensity={1.4} />
      <directionalLight position={[-4, 1, -2]} intensity={0.35} color={colors.glow} />
    </group>
  );
}

/* ── GRACE: glass cross in halo rings ──────────────────── */
function GraceScene({ colors, animate }: SceneProps) {
  const rig = useRef<THREE.Group>(null);
  const rings = useRef<THREE.Group>(null);
  useParallax(rig, 0.25, animate);
  useFrame((_, dt) => {
    if (!rings.current || !animate) return;
    rings.current.children.forEach((r, i) => {
      r.rotation.z += dt * (0.12 + i * 0.05) * (i % 2 ? -1 : 1);
      r.rotation.x += dt * 0.04 * (i + 1);
    });
  });
  const glass = (
    <meshPhysicalMaterial
      color={colors.primary}
      transmission={0.92}
      thickness={0.6}
      roughness={0.12}
      ior={1.45}
      clearcoat={1}
      attenuationColor={colors.glow}
      attenuationDistance={1.5}
      emissive={colors.glow}
      emissiveIntensity={0.08}
    />
  );
  return (
    <group ref={rig}>
      <Float speed={animate ? 1.2 : 0} rotationIntensity={0.25} floatIntensity={0.6}>
        <group rotation={[0, 0.5, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.32, 2.6, 0.32]} />
            {glass}
          </mesh>
          <mesh position={[0, 0.5, 0]} castShadow>
            <boxGeometry args={[1.6, 0.32, 0.32]} />
            {glass}
          </mesh>
        </group>
      </Float>
      <group ref={rings}>
        {[1.9, 2.25, 2.6].map((r, i) => (
          <mesh key={r} rotation={[Math.PI / 2 + i * 0.35, i * 0.6, 0]}>
            <torusGeometry args={[r, 0.012 + i * 0.004, 16, 160]} />
            <meshBasicMaterial color={colors.glow} transparent opacity={0.55 - i * 0.12} toneMapped={false} />
          </mesh>
        ))}
      </group>
      <Sparkles count={60} scale={[6, 5, 3]} size={2.2} speed={animate ? 0.3 : 0} color={colors.glow} opacity={0.7} />
      <Environment resolution={128}>
        <Lightformer form="ring" intensity={3} color={colors.glow} position={[0, 2, 4]} scale={3} />
        <Lightformer intensity={2} color="#ffffff" position={[-4, 1, 2]} scale={[2, 6, 1]} />
        <Lightformer intensity={1.5} color={colors.primary} position={[4, -1, 1]} scale={[2, 4, 1]} />
      </Environment>
    </group>
  );
}

/* ── COURT: basketball ─────────────────────────────────── */
function Basketball({ colors }: { colors: SceneColors }) {
  const R = 1.15;
  const seam = <meshStandardMaterial color={colors.secondary} roughness={0.9} />;
  const d = R * 0.55;
  const sideR = Math.sqrt(R * R - d * d);
  const pebble = useMemo(() => {
    // tiny procedural bump texture for the leather pebbling
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const rnd = seeded(7);
    g.fillStyle = "#808080";
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 1400; i++) {
      const v = 110 + rnd() * 60;
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.beginPath();
      g.arc(rnd() * 128, rnd() * 128, 0.8 + rnd() * 1.2, 0, Math.PI * 2);
      g.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(6, 3);
    return t;
  }, []);
  return (
    <group>
      <mesh castShadow>
        <sphereGeometry args={[R, 64, 64]} />
        <meshStandardMaterial color={colors.primary} roughness={0.78} bumpMap={pebble} bumpScale={0.6} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[R + 0.004, 0.02, 8, 128]} />{seam}</mesh>
      <mesh><torusGeometry args={[R + 0.004, 0.02, 8, 128]} />{seam}</mesh>
      <mesh position={[d, 0, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[sideR + 0.004, 0.02, 8, 128]} />{seam}</mesh>
      <mesh position={[-d, 0, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[sideR + 0.004, 0.02, 8, 128]} />{seam}</mesh>
    </group>
  );
}

function CourtScene({ colors, animate }: SceneProps) {
  const ball = useRef<THREE.Group>(null);
  const spin = useRef(0.6);
  const t = useRef(0);
  useFrame((state, dt) => {
    if (!ball.current) return;
    if (animate) t.current += dt;
    const bounce = Math.abs(Math.sin(t.current * 2.2));
    ball.current.position.y = -0.55 + bounce * 1.1;
    // squash on contact: compress Y, widen XZ when bounce ≈ 0
    const squash = 1 - Math.max(0, 0.12 - bounce) * 1.2;
    ball.current.scale.set(2 - squash, squash, 2 - squash);
    spin.current = THREE.MathUtils.damp(spin.current, 0.6, 1.5, dt);
    if (animate) {
      ball.current.rotation.x += dt * spin.current;
      ball.current.rotation.y += dt * (0.3 + state.pointer.x * 0.8);
    }
  });
  return (
    <group position={[0, 0.35, 0]} scale={0.9}>
      <group
        ref={ball}
        onClick={() => { spin.current = 9; }}
        onPointerOver={() => { document.body.style.cursor = "grab"; }}
        onPointerOut={() => { document.body.style.cursor = ""; }}
      >
        <Basketball colors={colors} />
      </group>
      <ContactShadows position={[0, -1.72, 0]} opacity={0.55} scale={7} blur={2.4} far={3} color="#000000" frames={animate ? Infinity : 1} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.76, 0]}>
        <ringGeometry args={[1.45, 1.48, 96]} />
        <meshBasicMaterial color={colors.glow} transparent opacity={0.6} toneMapped={false} />
      </mesh>
      <directionalLight position={[3, 5, 4]} intensity={2.2} castShadow />
      <pointLight position={[-3, 1, 2]} intensity={12} color={colors.glow} />
      <ambientLight intensity={0.45} />
    </group>
  );
}

/* ── STUDIO: vinyl + equaliser ring ────────────────────── */
function StudioScene({ colors, animate }: SceneProps) {
  const rig = useRef<THREE.Group>(null);
  const disc = useRef<THREE.Group>(null);
  const bars = useRef<THREE.InstancedMesh>(null);
  const N = 56;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const barColor = useMemo(() => {
    const a = new THREE.Color(colors.primary), b = new THREE.Color(colors.secondary);
    return Array.from({ length: N }, (_, i) => a.clone().lerp(b, Math.sin((i / N) * Math.PI)));
  }, [colors.primary, colors.secondary]);
  useParallax(rig, 0.3, animate);

  useFrame((state, dt) => {
    if (animate && disc.current) disc.current.rotation.y -= dt * 1.4;
    const m = bars.current;
    if (!m) return;
    const time = animate ? state.clock.elapsedTime : 0;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      // fake spectrum: three summed sines with different speeds per band
      const h = 0.25 + 0.55 * Math.abs(Math.sin(time * 2.1 + i * 0.45) * 0.6 + Math.sin(time * 3.7 + i * 0.13) * 0.4) + 0.2 * Math.abs(Math.sin(time * 1.3 + i));
      dummy.position.set(Math.cos(a) * 1.95, 0, Math.sin(a) * 1.95);
      dummy.rotation.set(0, -a, 0);
      dummy.scale.set(1, h, 1);
      dummy.position.y = (h * 0.6) / 2;
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      m.setColorAt(i, barColor[i]);
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });

  const grooves = [0.7, 0.85, 1.0, 1.12, 1.25, 1.38, 1.5];
  return (
    <group ref={rig}>
    <group rotation={[1.0, 0, 0]} position={[0, 0.1, 0]} scale={0.92}>
      <group ref={disc}>
        <mesh>
          <cylinderGeometry args={[1.65, 1.65, 0.05, 128]} />
          <meshStandardMaterial color="#0b0b10" roughness={0.32} metalness={0.4} />
        </mesh>
        {grooves.map((r) => (
          <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.027, 0]}>
            <ringGeometry args={[r, r + 0.012, 128]} />
            <meshBasicMaterial color="#2a2840" />
          </mesh>
        ))}
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.52, 0.52, 0.012, 64]} />
          <meshStandardMaterial color={colors.primary} roughness={0.5} emissive={colors.primary} emissiveIntensity={0.25} />
        </mesh>
        <mesh position={[0.2, 0.04, 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.3, 0.34, 48, 1, 0, Math.PI * 0.8]} />
          <meshBasicMaterial color={colors.secondary} />
        </mesh>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.08, 16]} />
          <meshStandardMaterial color="#cfcfd6" metalness={1} roughness={0.2} />
        </mesh>
      </group>
      {/* tonearm */}
      <group position={[1.95, 0.12, -1.2]} rotation={[0, 0.55, 0]}>
        <mesh><cylinderGeometry args={[0.12, 0.14, 0.12, 24]} /><meshStandardMaterial color="#cfcfd6" metalness={1} roughness={0.25} /></mesh>
        <mesh position={[-0.75, 0.05, 0.25]} rotation={[0, 0.3, Math.PI / 2]}>
          <cylinderGeometry args={[0.018, 0.018, 1.6, 12]} />
          <meshStandardMaterial color="#cfcfd6" metalness={1} roughness={0.25} />
        </mesh>
      </group>
      <instancedMesh ref={bars} args={[undefined, undefined, N]}>
        <boxGeometry args={[0.07, 0.6, 0.07]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <ambientLight intensity={0.35} />
      <pointLight position={[0, 3, 2]} intensity={18} color={colors.primary} />
      <pointLight position={[-3, 1, -1]} intensity={14} color={colors.secondary} />
      <directionalLight position={[2, 4, 3]} intensity={1.2} />
    </group>
    </group>
  );
}

/* ── CIRCUIT: node network ─────────────────────────────── */
function CircuitScene({ colors, animate }: SceneProps) {
  const rig = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  useParallax(rig, 0.5, animate);
  useFrame((_, dt) => { if (animate && spin.current) spin.current.rotation.y += dt * 0.12; });

  const { points, lines } = useMemo(() => {
    const rnd = seeded(42);
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 90; i++) {
      // fibonacci-ish shell with jitter, radius 1.6–2.4
      const y = 1 - (i / 89) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = i * 2.399963;
      const rad = 1.6 + rnd() * 0.8;
      pts.push(new THREE.Vector3(Math.cos(th) * r * rad, y * rad, Math.sin(th) * r * rad));
    }
    const seg: number[] = [];
    for (let i = 0; i < pts.length; i++)
      for (let j = i + 1; j < pts.length; j++)
        if (pts[i].distanceTo(pts[j]) < 0.95) seg.push(...pts[i].toArray(), ...pts[j].toArray());
    const pGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute("position", new THREE.Float32BufferAttribute(seg, 3));
    return { points: pGeo, lines: lGeo };
  }, []);

  return (
    <group ref={rig}>
      <group ref={spin}>
        <points geometry={points}>
          <pointsMaterial color={colors.primary} size={0.07} sizeAttenuation toneMapped={false} />
        </points>
        <lineSegments geometry={lines}>
          <lineBasicMaterial color={colors.primary} transparent opacity={0.28} />
        </lineSegments>
        <mesh>
          <icosahedronGeometry args={[1.05, 1]} />
          <meshBasicMaterial color={colors.secondary} wireframe transparent opacity={0.55} toneMapped={false} />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.55, 0]} />
          <meshStandardMaterial color={colors.primary} emissive={colors.primary} emissiveIntensity={0.6} flatShading />
        </mesh>
      </group>
      <ambientLight intensity={0.6} />
    </group>
  );
}

export function Scene({ theme, colors, animate }: { theme: ThemeId } & SceneProps) {
  switch (theme) {
    case "soft": return <SoftScene colors={colors} animate={animate} />;
    case "grace": return <GraceScene colors={colors} animate={animate} />;
    case "court": return <CourtScene colors={colors} animate={animate} />;
    case "studio": return <StudioScene colors={colors} animate={animate} />;
    case "circuit": return <CircuitScene colors={colors} animate={animate} />;
  }
}
