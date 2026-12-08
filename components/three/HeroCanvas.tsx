"use client";
import { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr, PerformanceMonitor } from "@react-three/drei";
import { THEMES } from "@/lib/themes";
import { useTheme } from "../ThemeProvider";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { useInView } from "@/hooks/useInView";
import { Scene } from "./Scenes";

/**
 * WebGL host. Performance guards:
 *  - frameloop "never" while scrolled out of view (zero GPU cost offscreen)
 *  - reduced motion → single static frame ("demand")
 *  - DPR capped at 1.75 and lowered automatically by PerformanceMonitor when FPS drops
 *  - context loss → falls back to the CSS poster
 */
export default function HeroCanvas() {
  const { theme, mode } = useTheme();
  const reduce = usePrefersReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>({ rootMargin: "100px" });
  const [dpr, setDpr] = useState(1.5);
  const [lost, setLost] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => { setLost(false); }, [theme]);

  if (lost) return null;
  const colors = THEMES[theme].three[mode];

  return (
    <div
      ref={ref}
      className="absolute inset-0 transition-opacity duration-700"
      style={{ opacity: ready ? 1 : 0, touchAction: "pan-y" }}
      aria-hidden="true"
    >
      <Canvas
        key={theme /* fresh scene per template; avoids leaking materials between them */}
        dpr={[1, dpr]}
        frameloop={!inView ? "never" : reduce ? "demand" : "always"}
        camera={{ position: [0, 0, 6.2], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: "default" }}
        shadows={theme === "court" || theme === "soft"}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", () => setLost(true), { once: true });
          requestAnimationFrame(() => setReady(true));
        }}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.75)} flipflops={3} onFallback={() => setDpr(1)} />
        <AdaptiveDpr pixelated={false} />
        <Suspense fallback={null}>
          <Scene theme={theme} colors={colors} animate={!reduce} />
        </Suspense>
      </Canvas>
    </div>
  );
}
