"use client";
/**
 * The site's character: a small boy in a lilac hoodie, built from primitives (no model download).
 * Origin at his feet, ~1.8 units tall, facing +Z.
 *
 * Rig: hips → thigh → knee → shin → foot, shoulder → upper arm → elbow → forearm → hand,
 * neck → head. Every joint is driven by critically damped springs toward a pose target,
 * so transitions between walk / idle / wave / cheer / lost blend instead of snapping.
 *
 * Behaviour comes through a mutable `ctrl` object (not props) so parents can steer him every frame
 * without React re-rendering.
 */
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "./RoundedBox";
import * as THREE from "three";

export type BoyMode = "walk" | "idle" | "wave" | "cheer" | "lost";
export interface BoyCtrl {
  mode: BoyMode;
  /** 0 = standing, 1 = full stride. Smoothed internally. */
  speed: number;
  /** Turn the head toward the pointer. */
  follow: boolean;
  /** Called on each footfall (for dust puffs). */
  onStep?: () => void;
  /** Where to look, in -1..1 viewport coords. Falls back to the canvas pointer. */
  look?: { x: number; y: number };
  /** Sit on a ledge: hips at the origin's height + 0.88, shins hanging over the front. Combines with idle / wave. */
  sit?: boolean;
}
export const makeCtrl = (mode: BoyMode = "idle"): BoyCtrl => ({ mode, speed: 0, follow: false });

export interface BoyColors { hoodie: string; pants: string; shoes: string; skin: string; hair: string }

const damp = THREE.MathUtils.damp;

export function Boy({ ctrl, colors, animate = true }: { ctrl: BoyCtrl; colors: BoyColors; animate?: boolean }) {
  const root = useRef<THREE.Group>(null);
  const hips = useRef<THREE.Group>(null);
  const chest = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const thighL = useRef<THREE.Group>(null), thighR = useRef<THREE.Group>(null);
  const kneeL = useRef<THREE.Group>(null), kneeR = useRef<THREE.Group>(null);
  const shL = useRef<THREE.Group>(null), shR = useRef<THREE.Group>(null);
  const elL = useRef<THREE.Group>(null), elR = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);
  const s = useRef({ phase: 0, amp: 0, t: 0, blink: 2.5, lastSin: 0, modeT: 0, mode: "idle" as BoyMode, glance: 0, glanceT: 3 });

  const mats = useMemo(() => ({
    hoodie: new THREE.MeshStandardMaterial({ color: colors.hoodie, roughness: 0.82 }),
    pants: new THREE.MeshStandardMaterial({ color: colors.pants, roughness: 0.9 }),
    shoes: new THREE.MeshStandardMaterial({ color: colors.shoes, roughness: 0.55 }),
    sole: new THREE.MeshStandardMaterial({ color: "#c9ccd3", roughness: 0.7 }),
    skin: new THREE.MeshStandardMaterial({ color: colors.skin, roughness: 0.6 }),
    hair: new THREE.MeshStandardMaterial({ color: colors.hair, roughness: 1 }),
    eye: new THREE.MeshBasicMaterial({ color: "#101114" }),
  }), [colors.hoodie, colors.pants, colors.shoes, colors.skin, colors.hair]);

  useFrame((state, rawDt) => {
    const dt = animate ? Math.min(rawDt, 1 / 30) : 0;
    if (dt === 0) return;
    const st = s.current;
    st.t += dt;
    if (ctrl.mode !== st.mode) { st.mode = ctrl.mode; st.modeT = 0; }
    st.modeT += dt;

    const walking = ctrl.mode === "walk";
    st.amp = damp(st.amp, walking ? ctrl.speed : 0, 6, dt);
    const a = st.amp;
    st.phase += dt * (3.2 + 6.5 * a) * (a > 0.015 ? 1 : 0);
    const sn = Math.sin(st.phase), cs = Math.cos(st.phase);

    // footfall: sin crosses zero while moving
    if (a > 0.15 && Math.sign(sn) !== Math.sign(st.lastSin)) ctrl.onStep?.();
    st.lastSin = sn;

    /* ── targets per pose ── */
    let tThL = -sn * 0.55 * a, tThR = sn * 0.55 * a;
    let tKnL = 0.06 + 0.95 * a * Math.max(0, cs) ** 1.4;
    let tKnR = 0.06 + 0.95 * a * Math.max(0, -cs) ** 1.4;
    let tShLx = sn * 0.5 * a, tShRx = -sn * 0.5 * a, tShLz = -0.12, tShRz = 0.12; // +z swings the right arm outward
    let tElL = -(0.25 + 0.35 * a), tElR = -(0.25 + 0.35 * a), tElRz = 0;
    let bodyY = 0.03 * a * (Math.abs(cs) - 0.5);
    let lean = 0.07 * a;
    const breathe = Math.sin(st.t * 2.1) * 0.015;

    if (ctrl.mode === "wave") {
      tShRz = 2.35; tShRx = 0; // upper arm out and up
      tElR = -0.15; tElRz = 0.35 + Math.sin(st.t * 9) * 0.5; // forearm swings side to side
      tShLz = -0.1; tElL = -0.2;
    } else if (ctrl.mode === "cheer") {
      const hop = Math.max(0, Math.sin(Math.min(st.modeT, 0.55) / 0.55 * Math.PI));
      bodyY = hop * 0.28;
      tKnL = tKnR = 0.35 * (1 - hop) + 0.05;
      tThL = tThR = -0.18 * (1 - hop);
      tShLz = -2.7; tShRz = 2.7; tElL = tElR = -0.2;
    } else if (ctrl.mode === "lost") {
      tShRz = -2.2; tShRx = -0.6; tElR = -1.9 + Math.sin(st.t * 8) * 0.12; // hand on head, scratching
      tShLz = -0.15; tElL = -0.4;
    }
    if (ctrl.sit) {
      // thighs forward, shins hanging, feet swinging out of step with each other
      const kick = Math.sin(st.t * 2.3);
      tThL = -1.5 + kick * 0.06; tThR = -1.5 - kick * 0.06;
      tKnL = 1.4 + kick * 0.3; tKnR = 1.4 - kick * 0.3;
      bodyY = 0; lean = -0.06;
      if (ctrl.mode !== "wave") { tShLz = -0.22; tShRz = 0.22; tShLx = tShRx = -0.35; tElL = tElR = -0.5; } // hands resting on the ledge
    } else if (ctrl.mode !== "wave" && ctrl.mode !== "cheer" && ctrl.mode !== "lost" && !walking) {
      // idle weight shift
      const shift = Math.sin(st.t * 0.7);
      tKnL = 0.06 + Math.max(0, shift) * 0.12;
      tKnR = 0.06 + Math.max(0, -shift) * 0.12;
    }

    /* ── springs ── */
    const k = 14;
    const J = (o: THREE.Object3D | null, x: number, z = 0) => {
      if (!o) return;
      o.rotation.x = damp(o.rotation.x, x, k, dt);
      o.rotation.z = damp(o.rotation.z, z, k * 0.8, dt);
    };
    J(thighL.current, tThL); J(thighR.current, tThR);
    J(kneeL.current, tKnL); J(kneeR.current, tKnR);
    J(shL.current, tShLx, tShLz); J(shR.current, tShRx, tShRz);
    J(elL.current, tElL); J(elR.current, tElR, tElRz);

    if (root.current) {
      root.current.position.y = damp(root.current.position.y, bodyY - (ctrl.mode === "cheer" || ctrl.sit ? 0 : (tKnL + tKnR) * 0.02), 18, dt);
    }
    if (hips.current) {
      hips.current.rotation.y = damp(hips.current.rotation.y, sn * 0.12 * a, 10, dt);
      hips.current.position.x = damp(hips.current.position.x, sn * 0.018 * a, 10, dt);
    }
    if (chest.current) {
      chest.current.rotation.y = damp(chest.current.rotation.y, -sn * 0.16 * a, 10, dt); // counter-rotate shoulders
      chest.current.rotation.x = damp(chest.current.rotation.x, lean, 6, dt);
      chest.current.scale.y = 1 + breathe;
    }

    /* ── head: lags behind the body, looks at pointer, glances around when idle ── */
    if (head.current) {
      let yaw = 0, pitch = 0, roll = 0;
      if (ctrl.mode === "lost") { yaw = Math.sin(st.t * 0.8) * 0.8; pitch = 0.15 + Math.sin(st.t * 0.4) * 0.12; roll = Math.sin(st.t * 0.8) * 0.12; }
      else if (ctrl.mode === "cheer") { pitch = -0.3; }
      else if (ctrl.follow) {
        const p = ctrl.look ?? state.pointer;
        yaw = THREE.MathUtils.clamp(p.x, -1.5, 1.5) * 0.55;
        pitch = -THREE.MathUtils.clamp(p.y, -1.5, 1.5) * 0.28;
      } else if (!walking) {
        st.glanceT -= dt;
        if (st.glanceT < 0) { st.glance = (Math.random() - 0.5) * 1.1; st.glanceT = 2 + Math.random() * 3; }
        yaw = st.glance;
      } else { pitch = -0.04; yaw = -sn * 0.06 * a; }
      head.current.rotation.y = damp(head.current.rotation.y, yaw, 5, dt);
      head.current.rotation.x = damp(head.current.rotation.x, pitch, 5, dt);
      head.current.rotation.z = damp(head.current.rotation.z, roll + sn * 0.03 * a, 6, dt);
    }

    // blink every 2–5s
    st.blink -= dt;
    if (eyes.current) eyes.current.scale.y = damp(eyes.current.scale.y, st.blink < 0.1 ? 0.08 : 1, 40, dt);
    if (st.blink < 0) st.blink = 2 + Math.random() * 3;
  });

  const leg = (side: -1 | 1) => (
    <group ref={side < 0 ? thighL : thighR} position={[side * 0.12, 0.88, 0]}>
      <mesh position={[0, -0.2, 0]} material={mats.pants} castShadow><capsuleGeometry args={[0.095, 0.26, 6, 14]} /></mesh>
      <group ref={side < 0 ? kneeL : kneeR} position={[0, -0.42, 0]}>
        <mesh position={[0, -0.19, 0]} material={mats.pants} castShadow><capsuleGeometry args={[0.085, 0.24, 6, 14]} /></mesh>
        <group position={[0, -0.4, 0.05]}>
          <RoundedBox args={[0.2, 0.1, 0.33]} radius={0.045} smoothness={4} material={mats.shoes} castShadow />
          <RoundedBox args={[0.21, 0.035, 0.34]} radius={0.015} smoothness={2} position={[0, -0.045, 0]} material={mats.sole} />
        </group>
      </group>
    </group>
  );
  const arm = (side: -1 | 1) => (
    <group ref={side < 0 ? shL : shR} position={[side * 0.33, 0.6, 0]}>
      <mesh position={[0, -0.14, 0]} material={mats.hoodie} castShadow><capsuleGeometry args={[0.078, 0.18, 6, 12]} /></mesh>
      <group ref={side < 0 ? elL : elR} position={[0, -0.29, 0]}>
        <mesh position={[0, -0.13, 0]} material={mats.hoodie} castShadow><capsuleGeometry args={[0.07, 0.16, 6, 12]} /></mesh>
        <mesh position={[0, -0.3, 0]} material={mats.skin}><sphereGeometry args={[0.072, 16, 12]} /></mesh>
      </group>
    </group>
  );

  return (
    <group ref={root}>
      <group ref={hips}>
        {leg(-1)}{leg(1)}
        <group ref={chest} position={[0, 0.86, 0]}>
          <RoundedBox args={[0.56, 0.66, 0.33]} radius={0.14} smoothness={5} position={[0, 0.34, 0]} material={mats.hoodie} castShadow />
          {/* front pocket */}
          <RoundedBox args={[0.3, 0.12, 0.02]} radius={0.01} smoothness={2} position={[0, 0.17, 0.165]} material={mats.hoodie} />
          {/* hood folded at the back */}
          <mesh position={[0, 0.63, -0.1]} rotation={[0.5, 0, 0]} material={mats.hoodie}><torusGeometry args={[0.16, 0.065, 10, 24, Math.PI]} /></mesh>
          {arm(-1)}{arm(1)}
          <mesh position={[0, 0.72, 0]} material={mats.skin}><cylinderGeometry args={[0.07, 0.08, 0.1, 12]} /></mesh>
          <group ref={head} position={[0, 0.76, 0]}>
            <mesh position={[0, 0.24, 0]} material={mats.skin} castShadow><sphereGeometry args={[0.25, 40, 28]} /></mesh>
            <mesh position={[0, 0.25, -0.005]} material={mats.hair}>
              <sphereGeometry args={[0.263, 40, 18, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
            </mesh>
            {[-0.25, 0.25].map((x) => (
              <mesh key={x} position={[x, 0.22, 0]} material={mats.skin}><sphereGeometry args={[0.05, 12, 10]} /></mesh>
            ))}
            <group ref={eyes} position={[0, 0.26, 0.222]}>
              {[-0.085, 0.085].map((x) => (
                <mesh key={x} position={[x, 0, 0]} material={mats.eye}><sphereGeometry args={[0.03, 12, 10]} /></mesh>
              ))}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

/** Reads the page tokens so the boy matches light/dark mode. */
export function boyColors(): BoyColors {
  const cs = getComputedStyle(document.documentElement);
  const dark = document.documentElement.dataset.mode === "dark";
  return {
    hoodie: cs.getPropertyValue("--lilac").trim() || "#c9b8ff",
    pants: dark ? "#3a3f4b" : "#2a2e38",
    shoes: "#f6f7f8",
    skin: "#8a5a3c",
    hair: "#17161a",
  };
}
