/**
 * Bakes the footer wordmark's letter outlines into components/three/wordmark-glyphs.json,
 * so the 3D footer needs no font loader and ships only the few letters it draws.
 *
 * Input: Mona Sans as a TTF (decompress the woff2 that next/font downloads, or use the
 * release from github.com/github/mona-sans). Matches the CSS wordmark: weight 600, width 125.
 *
 *   npx -y -p fontkit@2 node scripts/wordmark-glyphs.mjs path/to/MonaSans.ttf
 */
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { execSync } from "node:child_process";

const require = createRequire(import.meta.url);
let fontkit;
try { fontkit = require("fontkit"); }
catch { fontkit = require(execSync("npm root -g").toString().trim() + "/fontkit"); }

const WORD = "Opemipo";
const base = fontkit.openSync(process.argv[2]);
const font = base.getVariation({ wght: 600, wdth: 125 });
const r = (n) => Math.round(n * 10) / 10;

const glyphs = {};
for (const ch of new Set(WORD)) {
  const g = font.getGlyph(base.glyphsForString(ch)[0].id);
  const d = g.path.commands.map(({ command, args }) => {
    const a = args.map(r).join(" ");
    return { moveTo: "M", lineTo: "L", quadraticCurveTo: "Q", bezierCurveTo: "C", closePath: "Z" }[command] + (a ? " " + a : "");
  }).join(" ");
  glyphs[ch] = { a: r(g.advanceWidth), d };
}
const out = new URL("../components/three/wordmark-glyphs.json", import.meta.url);
writeFileSync(out, JSON.stringify({ upm: base.unitsPerEm, cap: base.capHeight, word: WORD, glyphs }));
console.log("wrote", out.pathname);
