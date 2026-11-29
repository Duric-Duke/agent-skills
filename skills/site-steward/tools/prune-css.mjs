// Remove from a shared stylesheet the rules that ONE departing page can use and no remaining page can.
// Everything else stays exactly as written (comments, formatting, dead rules, old stray braces).
// A comment goes only when every rule under it (up to the next comment) was removed.
//
// Usage:
//   node prune-css.mjs shared.css out.css --only departing.html --keep home.html other.html 404.html
// Optional: CSS_RUNTIME="js,in,open,..." classes your scripts add at run time (added to every page).
// Writes out.css and out.css.removed.txt (one removed selector per line). Prove the result with pixcmp.
import { readFileSync, writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const [inPath, outPath] = args;
const onlyAt = args.indexOf("--only"), keepAt = args.indexOf("--keep");
if (!inPath || !outPath || onlyAt < 0 || keepAt < 0) {
  console.error("usage: node prune-css.mjs shared.css out.css --only page.html --keep a.html b.html ...");
  process.exit(1);
}
const only = args[onlyAt + 1];
const keepPages = args.slice(keepAt + 1).filter((a) => !a.startsWith("--"));
const RUNTIME = (process.env.CSS_RUNTIME || "js,no-js,in,scrolled,menu-open,open,is-active,hero-slide,show,warn,is-open,is-closed,is-waiting,is-playing").split(",");

function classesOf(files) {
  const set = new Set(RUNTIME.map((c) => "." + c.trim()));
  for (const f of files) {
    const html = readFileSync(f, "utf8");
    for (const m of html.matchAll(/class="([^"]*)"/g)) m[1].split(/\s+/).filter(Boolean).forEach((c) => set.add("." + c));
    for (const m of html.matchAll(/id="([^"]*)"/g)) set.add("#" + m[1]);
    // classes written in JSON or scripts inside the page (e.g. "cls":"hero-slide--2")
    for (const m of html.matchAll(/"cls"\s*:\s*"([^"]+)"/g)) m[1].split(/\s+/).forEach((c) => set.add("." + c));
  }
  return set;
}
const keepHave = classesOf(keepPages);
const onlyHave = classesOf([only]);

const tokens = (sel) => sel.replace(/\[[^\]]*\]/g, "").replace(/:(not|is|where|has)\(([^)]*)\)/g, (m, fn, inner) => (fn === "not" ? "" : " " + inner)).match(/[.#][A-Za-z_][\w-]*/g) || [];
const matchIn = (set, sel) => sel.split(",").some((s) => tokens(s).every((t) => set.has(t)));
const keepRule = (sel) => matchIn(keepHave, sel) || !matchIn(onlyHave, sel);

function parse(text) {
  const items = [];
  let i = 0;
  while (i < text.length) {
    const ws = i;
    while (i < text.length && /\s/.test(text[i])) i++;
    if (i >= text.length) { items.push({ kind: "ws", text: text.slice(ws) }); break; }
    if (text.startsWith("/*", i)) {
      const end = text.indexOf("*/", i) + 2;
      items.push({ kind: "comment", text: text.slice(ws, end) });
      i = end; continue;
    }
    const start = i;
    while (i < text.length && text[i] !== "{" && text[i] !== ";") {
      if (text.startsWith("/*", i)) i = text.indexOf("*/", i) + 2; else i++;
    }
    if (text[i] === ";") { items.push({ kind: "stmt", text: text.slice(ws, i + 1) }); i++; continue; }
    let depth = 0, j = i;
    for (; j < text.length; j++) {
      if (text[j] === "{") depth++;
      else if (text[j] === "}") { depth--; if (depth === 0) break; }
    }
    const prelude = text.slice(start, i).replace(/\/\*[\s\S]*?\*\//g, "").trim();
    const lead = text.slice(ws, start);
    if (prelude.startsWith("@media") || prelude.startsWith("@supports")) {
      items.push({ kind: "group", lead, head: text.slice(start, i + 1), inner: parse(text.slice(i + 1, j)), tail: "}" });
    } else {
      items.push({ kind: "rule", prelude, text: text.slice(ws, j + 1) });
    }
    i = j + 1;
  }
  return items;
}

const keptFrames = new Set(), droppedFrames = new Set();
const framesIn = (text, set) => { for (const m of text.matchAll(/animation(?:-name)?\s*:\s*([^;}]+)/g)) m[1].split(",").forEach((a) => a.trim().split(/\s+/).forEach((w) => set.add(w))); };
function decide(items) {
  for (const it of items) {
    if (it.kind === "rule") {
      const p = it.prelude;
      if (p.startsWith("@font-face") || p === ":root" || p.startsWith("@keyframes") || p.startsWith("}")) it.keep = true;
      else it.keep = keepRule(p);
      if (!p.startsWith("@keyframes")) framesIn(it.text, it.keep ? keptFrames : droppedFrames);
    } else if (it.kind === "group") {
      decide(it.inner);
      it.keep = it.inner.some((x) => (x.kind === "rule" || x.kind === "group") && x.keep);
    }
  }
}
// a @keyframes goes only if removed rules used it and no kept rule does
function settleFrames(items) {
  for (const it of items) {
    if (it.kind === "rule" && it.prelude.startsWith("@keyframes")) {
      const name = it.prelude.split(/\s+/)[1];
      it.keep = keptFrames.has(name) || !droppedFrames.has(name);
    }
    if (it.kind === "group") { settleFrames(it.inner); it.keep = it.inner.some((x) => (x.kind === "rule" || x.kind === "group") && x.keep); }
  }
}
function settleComments(items) {
  for (let k = 0; k < items.length; k++) {
    const it = items[k];
    if (it.kind === "group") settleComments(it.inner);
    if (it.kind !== "comment") continue;
    let any = false, n = k + 1, seenRule = false;
    for (; n < items.length && items[n].kind !== "comment"; n++) {
      if (items[n].kind === "rule" || items[n].kind === "group") { seenRule = true; if (items[n].keep) any = true; }
    }
    if (n < items.length && items[n].kind === "comment" && !seenRule) { it.withNext = true; continue; }
    it.keep = any || !seenRule;
  }
  for (let k = items.length - 1; k >= 0; k--) if (items[k].withNext) items[k].keep = items[k + 1]?.keep ?? true;
}
function render(items) {
  return items.map((it) => {
    if (it.kind === "ws" || it.kind === "stmt") return it.text;
    if (!it.keep) return "";
    if (it.kind === "group") return it.lead + it.head + render(it.inner) + "\n" + it.tail;
    return it.text;
  }).join("");
}

const css = readFileSync(inPath, "utf8");
const items = parse(css);
decide(items);
settleFrames(items);
settleComments(items);
const out = render(items).replace(/\n{3,}/g, "\n\n");
writeFileSync(outPath, out.trimEnd() + "\n");
const removed = [];
(function list(xs) { for (const x of xs) { if (x.kind === "rule" && !x.keep) removed.push(x.prelude); if (x.kind === "group") list(x.inner); } })(items);
writeFileSync(outPath + ".removed.txt", removed.join("\n") + "\n");
console.log(`${css.length} -> ${out.length} bytes; removed ${removed.length} rules (see ${outPath}.removed.txt)`);
