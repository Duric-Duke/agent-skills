// Checks every snippet keeps the skill's rules. Run: node snippets/check.mjs
import { readdirSync, readFileSync } from "node:fs";
const dir = new URL("./", import.meta.url);
const files = readdirSync(dir).filter(f => /^\d\d-.*\.html$/.test(f)).sort();
let failed = 0;
const fail = (f, msg) => { failed++; console.log(`✗ ${f}: ${msg}`); };
for (const f of files) {
  const s = readFileSync(new URL(f, dir), "utf8");
  if (!/<html lang="/.test(s) || !/<title>/.test(s)) fail(f, "needs <html lang> and a <title>");
  if (!/name="viewport"/.test(s)) fail(f, "needs a viewport meta");
  if (!/prefers-reduced-motion/.test(s)) fail(f, "no reduced-motion path");
  if (/\binfinite\b|repeatCount="indefinite"/.test(s) && !/loop-ok/.test(s) && !/IntersectionObserver/.test(s)) fail(f, "a loop with no off-screen pause");
  if (/\binfinite\b/.test(s) && !/loop-ok/.test(s) && !/visibilitychange/.test(s)) fail(f, "a loop that keeps running in a hidden tab");
  const over = [...s.matchAll(/cubic-bezier\(([^)]+)\)/g)].some(m => m[1].split(",").map(Number).some(v => v > 1));
  if (over && !/overshoot-ok/.test(s)) fail(f, "overshoot easing without a reason (add <!-- overshoot-ok: why -->)");
  for (const m of s.matchAll(/([^{}]+)\{[^{}]*(stroke-dashoffset:1\b|translateY\(105%\))[^{}]*\}/g))
    if (!/\.js\b/.test(m[1])) fail(f, `hidden start state without the .js gate: ${m[1].trim()}`);
  for (const p of ["width", "height", "top", "left", "margin"])
    if (new RegExp(`transition:[^;}]*\\b${p}\\b`).test(s) && !/progress/.test(f.toLowerCase()) && !/25-loader/.test(f)) fail(f, `transitions a layout property (${p})`);
  if (!/href="index.html"/.test(s)) fail(f, "no link back to the gallery");
}
console.log(`${files.length} snippets checked, ${failed} problem(s)`);
process.exit(failed ? 1 : 0);
