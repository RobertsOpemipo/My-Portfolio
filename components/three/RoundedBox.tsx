"use client";
import { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/** Rounded box from three's own addons: same props as drei's, without pulling in all of drei. */
export function RoundedBox({ args: [w, h, d], radius = 0.05, smoothness = 4, children, ...mesh }:
  { args: [number, number, number]; radius?: number; smoothness?: number } & Omit<React.ComponentProps<"mesh">, "args">) {
  const geo = useMemo(() => new RoundedBoxGeometry(w, h, d, smoothness, radius), [w, h, d, smoothness, radius]);
  return <mesh geometry={geo} {...mesh}>{children}</mesh>;
}
