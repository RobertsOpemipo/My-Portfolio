"use client";
import { createElement, Fragment, type ElementType } from "react";
import { useTrigger } from "./useTrigger";

type Base = { text: string; className?: string; as?: ElementType; delay?: number; trigger?: "intro" | "view"; id?: string };

/**
 * Letters rise out of a mask. Real text sits in an sr-only span; the split copy is aria-hidden,
 * so screen readers read "Selected work", not "S e l e c t e d".
 * `lines` lets a heading break where we choose (the hero name).
 */
export function Rise({ text, lines, className = "", as = "span", delay = 0, trigger = "view", id, after }: Base & { lines?: string[]; after?: React.ReactNode }) {
  const [ref, on] = useTrigger<HTMLElement>(trigger);
  let i = 0;
  const rows = lines ?? [text];
  return createElement(as, { ref, id, className: `rise ${on ? "in" : ""} ${className}`, style: { "--d": `${delay}ms` } as React.CSSProperties },
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {rows.map((row, r) => (
          <span key={r} className={lines ? "block whitespace-nowrap" : undefined}>
            {row.split(" ").map((word, w, arr) => (
              <span key={w}>
                <span className="w">
                  {[...word].map((ch) => <span key={i} className="c" style={{ "--i": i++ } as React.CSSProperties}>{ch}</span>)}
                </span>
                {w < arr.length - 1 && " "}
              </span>
            ))}
            {r === rows.length - 1 ? after : null}
          </span>
        ))}
      </span>
    </>);
}
/** Words sharpen out of a blur, one after another. */
export function Blur({ text, className = "", as = "p", delay = 0, trigger = "view" }: Base) {
  const [ref, on] = useTrigger<HTMLElement>(trigger);
  const words = text.split(/(\s+)/).filter((w) => w.trim());
  return createElement(as, { ref, className: `blur ${on ? "in" : ""} ${className}`, style: { "--d": `${delay}ms` } as React.CSSProperties },
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => <span key={i} className="bw" style={{ "--i": i } as React.CSSProperties}>{w}{i < words.length - 1 ? " " : ""}</span>)}
      </span>
    </>);
}

/** Block that fades up when triggered. */
export function Up({ children, className = "", delay = 0, trigger = "view", as = "div" }: { children: React.ReactNode; className?: string; delay?: number; trigger?: "intro" | "view"; as?: ElementType }) {
  const [ref, on] = useTrigger<HTMLElement>(trigger);
  return createElement(as, { ref, className: `up ${on ? "in" : ""} ${className}`, style: { "--d": `${delay}ms` } as React.CSSProperties }, children);
}

/** A hairline that draws from the left. */
export function Rule({ className = "", delay = 0, trigger = "view" }: { className?: string; delay?: number; trigger?: "intro" | "view" }) {
  const [ref, on] = useTrigger<HTMLDivElement>(trigger);
  return <div ref={ref} aria-hidden="true" className={`draw h-px bg-line ${on ? "in" : ""} ${className}`} style={{ "--d": `${delay}ms` } as React.CSSProperties} />;
}

/**
 * Hover roll: each letter slides up and is replaced by its copy from below.
 * Put `roll-host` on the interactive parent (link or button).
 */
export function Roll({ text }: { text: string }) {
  // Letters are grouped into words, and each word clips its own copies, so a
  // title that wraps onto two lines never shows line one's copy on line two.
  // Lines may only break at spaces, or after "@" so an email address can wrap.
  let i = 0;
  const words = text.split(" ");
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="roll">
        {words.map((word, w) => (
          <Fragment key={w}>
            {w > 0 && " "}
            {word.split(/(?<=@)/).map((part, k) => (
              <Fragment key={k}>
                {k > 0 && <wbr />}
                <span className="rw">
                  {[...part].map((ch) => {
                    const n = i++;
                    return <span key={n} className="r" data-c={ch} style={{ "--i": n } as React.CSSProperties}>{ch}</span>;
                  })}
                </span>
              </Fragment>
            ))}
          </Fragment>
        ))}
      </span>
    </>
  );
}
