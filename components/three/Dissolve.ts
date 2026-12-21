/**
 * Letters that break into particles where the cursor passes, then settle back.
 *
 * The cursor leaves a short trail of points in world space, each fading out over LIFE seconds.
 * Both the solid letters and their particles read the same trail on the GPU:
 *  - the solid letter discards fragments where the trail is strong, with a grainy edge;
 *  - particles sampled on the letter's surface fly out there and fade in,
 *    then drift back onto the surface and fade as the trail fades.
 * No per-particle work happens on the CPU; the trail is 16 vec4 uniforms.
 */
import * as THREE from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";

export const TRAIL = 16;
const LIFE = 2.4; // seconds a trail point keeps the letters broken
const STEP = 0.035; // em the cursor must travel before a new trail point is laid

const GLSL = /* glsl */ `
uniform vec4 uTrail[${TRAIL}]; // xy = world position, w = strength 0..1
uniform float uRadius;
float dissolveAt(vec3 p) {
  float f = 0.0;
  for (int i = 0; i < ${TRAIL}; i++) {
    vec4 t = uTrail[i];
    f = max(f, t.w * (1.0 - smoothstep(uRadius * 0.3, uRadius, length(p.xy - t.xy))));
  }
  return f;
}
float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
`;

/** Shared by every material that reads the trail. */
export function makeTrailUniforms() {
  return {
    uTrail: { value: Array.from({ length: TRAIL }, () => new THREE.Vector4(0, 0, 0, 0)) },
    uRadius: { value: 0.34 },
    uTime: { value: 0 },
  };
}
export type TrailUniforms = ReturnType<typeof makeTrailUniforms>;

/** CPU side: lays trail points as the cursor moves and ages them. */
export class Trail {
  private pts = Array.from({ length: TRAIL }, () => ({ x: 0, y: 0, age: LIFE }));
  private next = 0;
  private last: { x: number; y: number } | null = null;
  constructor(private u: TrailUniforms) {}
  /** Feed the cursor's world position, or null when it isn't over the word. */
  feed(p: THREE.Vector3 | null) {
    if (!p) { this.last = null; return; }
    if (this.last && Math.hypot(p.x - this.last.x, p.y - this.last.y) < STEP) return;
    const pt = this.pts[this.next++ % TRAIL];
    pt.x = p.x; pt.y = p.y; pt.age = 0;
    this.last = { x: p.x, y: p.y };
  }
  update(dt: number) {
    this.u.uTime.value += dt;
    this.pts.forEach((pt, i) => {
      pt.age += dt;
      const k = Math.max(0, 1 - pt.age / LIFE);
      this.u.uTrail.value[i].set(pt.x, pt.y, 0, k * k * (3 - 2 * k)); // smoothstep fade
    });
  }
  get active() { return this.pts.some((pt) => pt.age < LIFE); }
}

/** Makes a standard material eat away where the trail is, with a grainy edge. */
export function dissolvable(mat: THREE.MeshStandardMaterial, u: TrailUniforms) {
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = "varying vec3 vDissolveWorld;\n" + shader.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\nvDissolveWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;",
    );
    shader.fragmentShader = "varying vec3 vDissolveWorld;\n" + GLSL + shader.fragmentShader.replace(
      "#include <clipping_planes_fragment>",
      `#include <clipping_planes_fragment>
      float dissolve = dissolveAt(vDissolveWorld);
      if (dissolve > 0.01 && dissolve + (hash13(floor(vDissolveWorld * 320.0)) - 0.5) * 0.55 > 0.38) discard;`,
    );
  };
  mat.customProgramCacheKey = () => "dissolve";
  return mat;
}

/** Points sampled evenly over a letter's surface, each with a random seed. */
export function sampleParticles(geo: THREE.BufferGeometry, count: number) {
  const sampler = new MeshSurfaceSampler(new THREE.Mesh(geo)).build();
  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count * 3);
  const p = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    sampler.sample(p);
    pos.set([p.x, p.y, p.z], i * 3);
    seed.set([Math.random(), Math.random(), Math.random()], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 3));
  g.computeBoundingSphere();
  // the burst carries points well outside the letter; don't let them be culled
  g.boundingSphere!.radius += 1;
  return g;
}

/** Surface area of a geometry, to share particles between letters fairly. */
export function surfaceArea(geo: THREE.BufferGeometry) {
  const pos = geo.attributes.position;
  const idx = geo.index;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const n = idx ? idx.count : pos.count;
  let area = 0;
  for (let i = 0; i < n; i += 3) {
    const [i0, i1, i2] = idx ? [idx.getX(i), idx.getX(i + 1), idx.getX(i + 2)] : [i, i + 1, i + 2];
    a.fromBufferAttribute(pos, i0); b.fromBufferAttribute(pos, i1); c.fromBufferAttribute(pos, i2);
    area += b.sub(a).cross(c.sub(a)).length() / 2;
  }
  return area;
}

/** Particles drawn as soft dots. Set uScale to half the drawing buffer height (px) on resize. */
export function particleMaterial(u: TrailUniforms, ink: string, accent: string) {
  return new THREE.ShaderMaterial({
    uniforms: {
      ...u,
      uInk: { value: new THREE.Color(ink) },
      uAccent: { value: new THREE.Color(accent) },
      uSize: { value: 0.026 }, // world units (em)
      uScale: { value: 300 },
    },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      ${GLSL}
      uniform float uTime;
      uniform float uSize;
      uniform float uScale;
      attribute vec3 aSeed;
      varying float vAlpha;
      varying float vAccent;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        float f = dissolveAt(wp.xyz);
        // burst outward and toward the viewer, with a slow swirl, then ease back as f fades
        vec3 spread = (aSeed - 0.5) * vec3(0.55, 0.45, 0.7) + vec3(0.0, 0.1, 0.28);
        float swirl = uTime * (0.8 + aSeed.z) + aSeed.x * 6.2832;
        spread.xy += vec2(cos(swirl), sin(swirl)) * 0.05;
        wp.xyz += spread * f * (0.6 + aSeed.y * 0.8);
        vec4 mv = viewMatrix * wp;
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * (0.7 + aSeed.z * 0.9) * (1.0 + f * 0.6) * uScale / -mv.z;
        vAlpha = smoothstep(0.05, 0.35, f) * (0.75 + aSeed.y * 0.25);
        vAccent = step(0.82, aSeed.x);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uInk;
      uniform vec3 uAccent;
      varying float vAlpha;
      varying float vAccent;
      void main() {
        if (vAlpha < 0.01) discard;
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        if (d > 0.5) discard;
        gl_FragColor = vec4(mix(uInk, uAccent, vAccent), vAlpha * smoothstep(0.5, 0.3, d));
      }
    `,
  });
}
