/**
 * Layout of the 3D footer wordmark, kept free of three.js so the page can size the
 * footer (and its text fallback) without loading the 3D chunk.
 */
import glyphs from "./wordmark-glyphs.json";

export { glyphs };
export const EM = 1 / glyphs.upm;
export const TRACK = -0.01; // a touch looser than the flat CSS wordmark, so the 3D letters don't run into each other
export const DEPTH = 0.2;
/** Word width ÷ canvas width: the side margin leaves room for the word to tilt toward the cursor. */
export const FIT = 1.08;
/** Word layout in em: each letter's centre x, plus the word's full width. */
export const WORD = (() => {
  const xs: number[] = [];
  let x = 0;
  for (const ch of glyphs.word) {
    const a = glyphs.glyphs[ch as keyof typeof glyphs.glyphs].a * EM;
    xs.push(x + a / 2);
    x += a + TRACK;
  }
  const width = x - TRACK;
  return { xs: xs.map((v) => v - width / 2), width };
})();
/**
 * Vertical extent of the scene in em: p descenders below, the boy's raised hand above the O.
 * On phones the boy is drawn larger (else he'd be a few pixels tall), so the box is taller.
 */
export const FOOTER_BOX = { bottom: -0.24, top: 1.2 };
export const FOOTER_BOX_COMPACT = { bottom: -0.24, top: 1.48 };
export const BOY_SCALE = 0.25;
export const BOY_SCALE_COMPACT = 0.4;
/** Below this canvas width (px), use the compact framing. Matches Tailwind's sm breakpoint. */
export const COMPACT_BELOW = 640;
const aspect = (box: { bottom: number; top: number }) => (WORD.width * FIT) / (box.top - box.bottom);
export const FOOTER_ASPECT = aspect(FOOTER_BOX);
export const FOOTER_ASPECT_COMPACT = aspect(FOOTER_BOX_COMPACT);

