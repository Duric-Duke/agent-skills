// One-off: make a stylesheet for one page out of the shared style.css, keeping only the rules that
// can match that page. A rule stays if any of its selectors uses only classes and ids that appear in the
// page's HTML, or that main.js adds at run time. @font-face, :root and used @keyframes stay.
// Usage: node split-css.mjs <style.css> <page.html> <out.css> "<header comment>"
import { readFileSync, writeFileSync } from "node:fs";

const [cssPath, htmlPath, outPath, header] = process.argv.slice(2);
const css = readFileSync(cssPath, "utf8");
const html = readFileSync(htmlPath, "utf8");

// classes and ids the page can carry
const have = new Set();
for (const m of html.matchAll(/class="([^"]*)"/g)) m[1].split(/\s+/).filter(Boolean).forEach((c) => have.add("." + c));
for (const m of html.matchAll(/id="([^"]*)"/g)) have.add("#" + m[1]);
// added by main.js
// Edit RUNTIME (or set CSS_RUNTIME="a,b,c") to match the classes your own scripts add.
const RUNTIME = (process.env.CSS_RUNTIME || "js,no-js,in,scrolled,menu-open,open,is-active,is-waiting,is-playing,is-open,is-closed,show,warn,hero-slide").split(",");
for (const c of RUNTIME) have.add("." + c.trim());

// Split CSS into top-level items, the way a browser does (comments removed; a stray "}" at top level
// glues itself to the next rule's selector, which then never matches, so that rule is dropped).
function items(text) {
  text = text.replace(/\/\*[\s\S]*?\*\//g, "");
  const out = [];
  let i = 0;
  while (i < text.length) {
    while (i < text.length && /\s/.test(text[i])) i++;
    if (i >= text.length) break;
    const start = i;
    while (i < text.length && text[i] !== "{" && text[i] !== ";") i++;
    if (text[i] === ";") { out.push({ prelude: text.slice(start, i).trim(), body: null }); i++; continue; }
    const prelude = text.slice(start, i).trim();
    let depth = 0, j = i;
    for (; j < text.length; j++) {
      if (text[j] === "{") depth++;
      else if (text[j] === "}") { depth--; if (depth === 0) break; }
    }
    out.push({ prelude, body: text.slice(i + 1, j) });
    i = j + 1;
  }
  return out;
}

const tokens = (sel) => sel.replace(/\[[^\]]*\]/g, "").replace(/:(not|is|where|has)\(([^)]*)\)/g, (m, fn, inner) => (fn === "not" ? "" : " " + inner)).match(/[.#][A-Za-z_][\w-]*/g) || [];
const canMatch = (selectorList) => {
  if (selectorList.startsWith("}")) return false; // the stray brace case
  return selectorList.split(",").some((s) => tokens(s).every((t) => have.has(t)));
};

const usedFrames = new Set();
function keep(list, indent) {
  const lines = [];
  for (const it of list) {
    const p = it.prelude;
    if (it.body === null) continue;
    if (p.startsWith("@font-face")) { lines.push(indent + p + "{" + it.body.trim() + "}"); continue; }
    if (p.startsWith("@keyframes")) { lines.push({ frames: p.split(/\s+/)[1], text: indent + p + "{" + it.body.trim() + "}" }); continue; }
    if (p.startsWith("@media") || p.startsWith("@supports")) {
      const inner = keep(items(it.body), indent + "  ");
      if (inner.some((l) => typeof l === "string" || l.frames)) lines.push(indent + p + "{", ...inner, indent + "}");
      continue;
    }
    if (p === ":root" || canMatch(p)) {
      const body = it.body.trim().replace(/\s*\n\s*/g, "");
      for (const m of body.matchAll(/animation(?:-name)?\s*:\s*([^;]+)/g)) m[1].split(",").forEach((a) => a.trim().split(/\s+/).forEach((w) => usedFrames.add(w)));
      lines.push(indent + p.replace(/\s*\n\s*/g, " ") + "{" + body + "}");
    }
  }
  return lines;
}

const kept = keep(items(css), "");
const out = kept.map((l) => (typeof l === "string" ? l : usedFrames.has(l.frames) ? l.text : null)).filter((l) => l !== null);
writeFileSync(outPath, header + "\n\n" + out.join("\n").replace(/url\("fonts\//g, 'url("/fonts/') + "\n");
console.log(`kept ${out.length} lines from ${items(css).length} top-level items -> ${outPath}`);
