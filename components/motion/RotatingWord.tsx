"use client";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

/**
 * Cycles through words in place: the outgoing word's letters lift away,
 * the incoming word's letters rise in, and the slot's width springs to fit.
 */
export function RotatingWord({ words, interval = 2400, className = "" }: { words: string[]; interval?: number; className?: string }) {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % words.length), interval);
    return () => clearInterval(id);
  }, [words.length, interval]);

  const word = words[i];
  return (
    <span className={`relative inline-flex ${className}`}>
      <span className="sr-only">{words.join(", ")}</span>
      <motion.span aria-hidden="true" layout={!reduce} transition={{ type: "spring", stiffness: 260, damping: 30 }}
        className="relative inline-flex overflow-hidden pb-[0.1em] -mb-[0.1em] align-bottom">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={word} className="inline-flex whitespace-pre">
            {[...word].map((ch, k) => (
              <motion.span key={k} className="inline-block"
                initial={reduce ? { opacity: 0 } : { y: "105%", opacity: 0, filter: "blur(4px)" }}
                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                exit={reduce ? { opacity: 0 } : { y: "-105%", opacity: 0, filter: "blur(4px)" }}
                transition={{ duration: 0.6, ease: [0.19, 1, 0.22, 1], delay: k * 0.022 }}>
                {ch}
              </motion.span>
            ))}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </span>
  );
}
