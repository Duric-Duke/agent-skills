// One-off: remove the plain light background around a logo (flood fill from the edges, so white
// parts inside the artwork stay), soften the cut edge, and trim to the artwork with a small margin.
// Usage: node cutout.mjs in.png out.png
import { readFileSync, writeFileSync } from "node:fs";
import pngjs from "pngjs"; // npm install (inside tools/)
const { PNG } = pngjs;

const [inPath, outPath] = process.argv.slice(2);
const img = PNG.sync.read(readFileSync(inPath));
const { width: W, height: H, data } = img;
const at = (x, y) => (y * W + x) * 4;

// background colour: average of the four corners
let bg = [0, 0, 0];
for (const [x, y] of [[2, 2], [W - 3, 2], [2, H - 3], [W - 3, H - 3]]) { const i = at(x, y); bg = bg.map((v, k) => v + data[i + k] / 4); }
const dist = (i) => Math.max(Math.abs(data[i] - bg[0]), Math.abs(data[i + 1] - bg[1]), Math.abs(data[i + 2] - bg[2]));

const HARD = 18, SOFT = 60; // within HARD of the background: fully clear; up to SOFT: partly clear (edge)
const seen = new Uint8Array(W * H);
const stack = [];
for (let x = 0; x < W; x++) stack.push([x, 0], [x, H - 1]);
for (let y = 0; y < H; y++) stack.push([0, y], [W - 1, y]);
while (stack.length) {
  const [x, y] = stack.pop();
  if (x < 0 || y < 0 || x >= W || y >= H) continue;
  const p = y * W + x;
  if (seen[p]) continue;
  const i = p * 4, d = dist(i);
  if (d > SOFT) continue;
  seen[p] = 1;
  if (d <= HARD) data[i + 3] = 0;
  else {
    // edge pixel: partly transparent, and undo the light background mixed into its colour
    const a = (d - HARD) / (SOFT - HARD);
    for (let k = 0; k < 3; k++) data[i + k] = Math.max(0, Math.min(255, Math.round((data[i + k] - bg[k] * (1 - a)) / a)));
    data[i + 3] = Math.round(255 * a);
    continue; // do not spread past the edge
  }
  stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
}

// trim to the artwork
let x0 = W, y0 = H, x1 = 0, y1 = 0;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (data[at(x, y) + 3] > 8) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
const m = 6; x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(W - 1, x1 + m); y1 = Math.min(H - 1, y1 + m);
const out = new PNG({ width: x1 - x0 + 1, height: y1 - y0 + 1 });
for (let y = y0; y <= y1; y++) data.copy(out.data, ((y - y0) * out.width) * 4, at(x0, y), at(x1, y) + 4);
writeFileSync(outPath, PNG.sync.write(out));
console.log(`background ${bg.map(Math.round)}; trimmed to ${out.width}x${out.height}`);
