"use client";
import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity, wrap } from "motion/react";
import { useRef } from "react";

/**
 * Endless row that drifts on its own and speeds up with your scroll.
 * Scrolling up reverses it. Copies are aria-hidden; the list is read once.
 */
export function VelocityMarquee({ items, base = 2.2, className = "", reverse = false, outline = false }: {
  items: readonly string[]; base?: number; className?: string; reverse?: boolean; outline?: boolean;
}) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const v = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const boost = useTransform(v, [-1500, 0, 1500], [-5, 0, 5], { clamp: false });
  const dir = useRef(reverse ? -1 : 1);
  const tx = useTransform(x, (n) => `${wrap(-50, 0, n)}%`);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    const b = boost.get();
    if (b < 0) dir.current = reverse ? 1 : -1;
    else if (b > 0) dir.current = reverse ? -1 : 1;
    const move = dir.current * base * (delta / 1000) * (1 + Math.abs(b));
    x.set(x.get() - move);
  });

  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden} className="flex shrink-0 items-center">
      {items.map((it) => (
        <li key={it} className={`flex items-center whitespace-nowrap ${outline ? "outline" : ""}`}>
          <span>{it}</span>
          <span aria-hidden="true" className="mx-[0.35em] inline-block size-[0.28em] rounded-full bg-lilac" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div className="marquee-row" style={{ x: tx }}>
        {row(false)}{row(true)}
      </motion.div>
    </div>
  );
}
