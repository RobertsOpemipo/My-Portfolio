"use client";
/**
 * The site's character: a small boy in a lilac hoodie, built from primitives (no model download).
 * Origin is at his feet; he is ~1.8 units tall and faces +Z.
 *
 * Behaviour is driven through a mutable `ctrl` object, never props, so the parent can
 * change speed/mode every frame without React re-rendering.
 */
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";

export type BoyMode = "walk" | "idle" | "wave" | "lost";
export interface BoyCtrl {
  mode: BoyMode;
  /** 0 = standing still, 1 = full stride. Smoothed internally. */
  speed: number;
  /** Turn the head toward the pointer. */
  follow: boolean;
}
export const makeCtrl = (mode: BoyMode = "idle"): BoyCtrl => ({ mode, speed: 0, follow: false });

export interface BoyColors { hoodie: string; pants: string; shoes: string; skin: string; hair: string }

export function Boy({ ctrl, colors, animate = true }: { ctrl: BoyCtrl; colors: BoyColors; animate?: boolean }) {
  const body = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);
  const s = useRef({ phase: 0, amp: 0, t: 0, blink: 2.5 });

  const mats = useMemo(() => ({
    hoodie: new THREE.MeshStandardMaterial({ color: colors.hoodie, roughness: 0.85 }),
    pants: new THREE.MeshStandardMaterial({ color: colors.pants, roughness: 0.9 }),
    shoes: new THREE.MeshStandardMaterial({ color: colors.shoes, roughness: 0.6 }),
    skin: new THREE.MeshStandardMaterial({ color: colors.skin, roughness: 0.7 }),
    hair: new THREE.MeshStandardMaterial({ color: colors.hair, roughness: 1 }),
    eye: new THREE.MeshBasicMaterial({ color: "#111216" }),
  }), [colors.hoodie, colors.pants, colors.shoes, colors.skin, colors.hair]);

  useFrame((state, rawDt) => {
    const dt = animate ? Math.min(rawDt, 0.05) : 0;
    const st = s.current;
    st.t += dt;
    const walking = ctrl.mode === "walk";
    st.amp = THREE.MathUtils.damp(st.amp, walking ? ctrl.speed : 0, 8, dt);
    st.phase += dt * (4 + 6 * st.amp) * (st.amp > 0.02 ? 1 : 0);

    const swing = Math.sin(st.phase) * 0.65 * st.amp;
    if (legL.current) legL.current.rotation.x = swing;
    if (legR.current) legR.current.rotation.x = -swing;
    if (body.current) body.current.position.y = Math.abs(Math.cos(st.phase)) * 0.05 * st.amp;

    const breathe = Math.sin(st.t * 2.2) * 0.012;
    if (torso.current) {
      torso.current.scale.y = 1 + breathe;
      torso.current.rotation.y = Math.sin(st.phase) * 0.08 * st.amp;
      torso.current.rotation.x = 0.06 * st.amp; // lean into the walk
    }

    // arms: opposite to legs while walking; special poses otherwise
    const k = 1 - Math.exp(-10 * dt);
    const lerp = (o: THREE.Object3D | null, x: number, z: number) => {
      if (!o) return;
      o.rotation.x = THREE.MathUtils.lerp(o.rotation.x, x, k);
      o.rotation.z = THREE.MathUtils.lerp(o.rotation.z, z, k);
    };
    if (ctrl.mode === "wave") {
      lerp(armL.current, -swing * 0.8, 0.08);
      lerp(armR.current, Math.sin(st.t * 9) * 0.15, -2.55 + Math.sin(st.t * 9) * 0.35);
    } else if (ctrl.mode === "lost") {
      lerp(armL.current, 0, 0.12);
      lerp(armR.current, -0.4 + Math.sin(st.t * 7) * 0.12, -2.35); // scratching his head
    } else {
      lerp(armL.current, -swing * 0.8, 0.1);
      lerp(armR.current, swing * 0.8, -0.1);
    }

    if (head.current) {
      let yaw = 0, pitch = 0;
      if (ctrl.mode === "lost") { yaw = Math.sin(st.t * 0.9) * 0.75; pitch = 0.12 + Math.sin(st.t * 0.45) * 0.1; }
      else if (ctrl.follow) { yaw = state.pointer.x * 0.6; pitch = -state.pointer.y * 0.3; }
      else { yaw = Math.sin(st.phase) * 0.04 * st.amp; }
      head.current.rotation.y = THREE.MathUtils.lerp(head.current.rotation.y, yaw, 1 - Math.exp(-5 * dt));
      head.current.rotation.x = THREE.MathUtils.lerp(head.current.rotation.x, pitch, 1 - Math.exp(-5 * dt));
      head.current.rotation.z = ctrl.mode === "lost" ? Math.sin(st.t * 0.9) * 0.08 : 0;
    }

    // blink every 2–5s
    st.blink -= dt;
    if (eyes.current) eyes.current.scale.y = st.blink < 0.12 ? 0.1 : 1;
    if (st.blink < 0) st.blink = 2 + Math.random() * 3;
  });

  return (
    <group ref={body}>
      {/* legs: pivot at hips */}
      {[[-0.12, legL], [0.12, legR]].map(([x, ref]) => (
        <group key={x as number} ref={ref as React.RefObject<THREE.Group>} position={[x as number, 0.86, 0]}>
          <mesh position={[0, -0.4, 0]} material={mats.pants} castShadow>
            <capsuleGeometry args={[0.09, 0.62, 6, 14]} />
          </mesh>
          <RoundedBox args={[0.19, 0.11, 0.32]} radius={0.05} smoothness={4} position={[0, -0.8, 0.05]} material={mats.shoes} castShadow />
        </group>
      ))}

      <group ref={torso} position={[0, 0.86, 0]}>
        {/* hoodie body */}
        <RoundedBox args={[0.54, 0.66, 0.32]} radius={0.13} smoothness={5} position={[0, 0.34, 0]} material={mats.hoodie} castShadow />
        {/* hood folded at the back */}
        <mesh position={[0, 0.62, -0.1]} rotation={[0.5, 0, 0]} material={mats.hoodie}>
          <torusGeometry args={[0.16, 0.06, 10, 24, Math.PI]} />
        </mesh>
        {/* arms: pivot at shoulders */}
        {[[-0.33, armL, 1], [0.33, armR, -1]].map(([x, ref, side]) => (
          <group key={x as number} ref={ref as React.RefObject<THREE.Group>} position={[x as number, 0.6, 0]} rotation={[0, 0, (side as number) * 0.1]}>
            <mesh position={[0, -0.27, 0]} material={mats.hoodie} castShadow>
              <capsuleGeometry args={[0.075, 0.42, 6, 12]} />
            </mesh>
            <mesh position={[0, -0.56, 0]} material={mats.skin}>
              <sphereGeometry args={[0.075, 16, 12]} />
            </mesh>
          </group>
        ))}
        {/* neck */}
        <mesh position={[0, 0.72, 0]} material={mats.skin}>
          <cylinderGeometry args={[0.07, 0.08, 0.1, 12]} />
        </mesh>
        {/* head: pivot at neck */}
        <group ref={head} position={[0, 0.76, 0]}>
          <mesh position={[0, 0.24, 0]} material={mats.skin} castShadow>
            <sphereGeometry args={[0.25, 32, 24]} />
          </mesh>
          {/* short hair cap */}
          <mesh position={[0, 0.25, -0.005]} material={mats.hair}>
            <sphereGeometry args={[0.262, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
          </mesh>
          {/* ears */}
          {[-0.25, 0.25].map((x) => (
            <mesh key={x} position={[x, 0.22, 0]} material={mats.skin}><sphereGeometry args={[0.05, 12, 10]} /></mesh>
          ))}
          <group ref={eyes} position={[0, 0.25, 0.22]}>
            {[-0.085, 0.085].map((x) => (
              <mesh key={x} position={[x, 0, 0]} material={mats.eye}><sphereGeometry args={[0.03, 12, 10]} /></mesh>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}

/** Reads the page tokens so the boy matches light/dark mode. */
export function boyColors(): BoyColors {
  const cs = getComputedStyle(document.documentElement);
  const v = (n: string, f: string) => cs.getPropertyValue(n).trim() || f;
  const dark = document.documentElement.dataset.mode === "dark";
  return {
    hoodie: v("--lilac", "#c9b8ff"),
    pants: dark ? "#3a3f4b" : "#2a2e38",
    shoes: "#f6f7f8",
    skin: "#8a5a3c",
    hair: "#17161a",
  };
}
