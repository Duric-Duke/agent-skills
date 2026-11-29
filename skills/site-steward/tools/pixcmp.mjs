// Pixel comparison of two screenshots (same size).
// Usage: node pixcmp.mjs a.png b.png [--where]
//   prints the number of differing pixels (pixelmatch threshold 0.1); 0 means identical.
//   --where also prints the 50px-tall bands that differ, with their x range, to find the change.
// Exit code: 0 identical, 1 different, 2 sizes differ.
import { readFileSync } from "node:fs";
import pngjs from "pngjs";
import pm from "pixelmatch";
const { PNG } = pngjs;
const pixelmatch = pm.default || pm;

const [aPath, bPath, flag] = process.argv.slice(2);
if (!aPath || !bPath) { console.error("usage: node pixcmp.mjs a.png b.png [--where]"); process.exit(3); }
const a = PNG.sync.read(readFileSync(aPath)), b = PNG.sync.read(readFileSync(bPath));
if (a.width !== b.width || a.height !== b.height) {
  console.log(`sizes differ: ${a.width}x${a.height} vs ${b.width}x${b.height}`);
  process.exit(2);
}
const diff = pixelmatch(a.data, b.data, null, a.width, a.height, { threshold: 0.1 });
console.log(`different pixels: ${diff}`);
if (flag === "--where" && diff) {
  const bands = new Map();
  for (let y = 0; y < a.height; y++) for (let x = 0; x < a.width; x++) {
    const i = (y * a.width + x) * 4;
    if (Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) > 30) {
      const band = Math.floor(y / 50) * 50, r = bands.get(band) || { n: 0, x0: Infinity, x1: 0 };
      r.n++; r.x0 = Math.min(r.x0, x); r.x1 = Math.max(r.x1, x); bands.set(band, r);
    }
  }
  for (const [y, r] of [...bands].sort((p, q) => p[0] - q[0])) console.log(`y ${y}-${y + 49}: ${r.n} px, x ${r.x0}-${r.x1}`);
}
process.exit(diff ? 1 : 0);
