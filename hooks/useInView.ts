"use client";
import { useEffect, useRef, useState } from "react";

/** IntersectionObserver hook (cf. usehooks.com/useintersectionobserver). */
export function useInView<T extends Element>(options: IntersectionObserverInit = { rootMargin: "0px" }) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), options);
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.rootMargin, options.threshold]);
  return [ref, inView] as const;
}
