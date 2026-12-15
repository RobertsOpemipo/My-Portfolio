"use client";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, useVelocity } from "motion/react";
import { projects } from "@/lib/projects";
import { useEffect, useState } from "react";

type Preview = { src: string; label: string };

/**
 * Screenshot card that trails the pointer over rows marked [data-preview="/work/x.webp"].
 * It leans a little with horizontal speed. Fine pointers only; touch devices get the image inline instead.
 */
export function ProjectPreview() {
  const [enabled, setEnabled] = useState(false);
  const [cur, setCur] = useState<Preview | null>(null);
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 30, mass: 0.7 });
  const sy = useSpring(y, { stiffness: 260, damping: 30, mass: 0.7 });
  const rotate = useTransform(useVelocity(sx), [-1500, 0, 1500], [-7, 0, 7], { clamp: true });

  useEffect(() => {
    const mq = matchMedia("(hover: hover) and (pointer: fine)");
    if (!mq.matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setEnabled(true);
    // warm the cache so the first hover isn't blank
    // (every group, not only the tab on screen)
    projects.forEach((p) => { if (p.image) new Image().src = p.image; });
    let last: string | null = null;
    const move = (e: PointerEvent) => {
      // sit beside the cursor (not on top of the text being read), kept inside the viewport
      x.set(Math.min(e.clientX + 28, innerWidth - 24 * 16 - 24));
      y.set(Math.min(Math.max(e.clientY - 8.5 * 16, 80), innerHeight - 13 * 16));
      const host = (e.target as Element | null)?.closest?.<HTMLElement>("[data-preview]");
      const src = host?.dataset.preview ?? null;
      if (src !== last) { last = src; setCur(src ? { src, label: host!.dataset.label ?? "View" } : null); }
    };
    const hide = () => { last = null; setCur(null); };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", hide, { passive: true });
    document.addEventListener("pointerleave", hide);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("scroll", hide); document.removeEventListener("pointerleave", hide); };
  }, [x, y]);

  if (!enabled) return null;
  return (
    <motion.div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[80]" style={{ x: sx, y: sy, rotate }}>
      <AnimatePresence>
        {cur && (
          <motion.div key="card"
            style={{ transformOrigin: "0% 50%" }}
            initial={{ opacity: 0, scale: 0.6, clipPath: "inset(50% 50% 50% 50% round 14px)" }}
            animate={{ opacity: 1, scale: 1, clipPath: "inset(0% 0% 0% 0% round 14px)" }}
            exit={{ opacity: 0, scale: 0.7, clipPath: "inset(50% 50% 50% 50% round 14px)" }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            className="relative w-[24rem] overflow-hidden rounded-[14px] shadow-[0_24px_60px_-20px_rgb(0_0_0/0.45)]">
            <AnimatePresence initial={false} mode="popLayout">
              {/* crossfade + slide when moving between rows */}
              <motion.img key={cur.src} src={cur.src} alt="" width={1200} height={611} className="block aspect-[1200/611] w-full object-cover"
                initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }}
                transition={{ duration: 0.35, ease: [0.19, 1, 0.22, 1] }} />
            </AnimatePresence>
            <span className="semi-wide absolute bottom-3 right-3 rounded-full bg-lilac px-3 py-1 text-xs font-semibold text-[#1a1c22]">{cur.label}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
