#!/usr/bin/env node
// Smoke test for a deployed site (and optionally its CMS). Node 18+.
// Usage: node scripts/smoke.mjs https://www.example.co.za [https://cms.example.co.za] [--health /healthz] [--admin /admin/login]
// Exits 1 if any check fails, so it can gate a deploy.
const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(name); return i >= 0 ? args.splice(i, 2)[1] : dflt; };
const healthPath = opt("--health", "/healthz");
const adminPath = opt("--admin", "/admin/login");
const [site, cms] = args;
if (!site) { console.error("usage: node scripts/smoke.mjs <site-url> [cms-url] [--health /healthz] [--admin /admin/login]"); process.exit(2); }

const results = [];
async function check(label, url, { expect = (r) => r.ok, redirect = "follow", slowMs = 3000 } = {}) {
  const t = Date.now();
  try {
    const r = await fetch(url, { redirect, signal: AbortSignal.timeout(15000) });
    const ms = Date.now() - t;
    const ok = expect(r);
    results.push({ ok, label, detail: `${r.status} in ${ms} ms${ms > slowMs ? " (slow)" : ""}` });
  } catch (e) {
    results.push({ ok: false, label, detail: e.cause?.code || e.message });
  }
}

const u = new URL(site);
await check("site home", site);
await check("health check (404 = none)", new URL(healthPath, site), { expect: (r) => r.status === 200 || r.status === 404 });
if (u.protocol === "https:") {
  const http = new URL(site); http.protocol = "http:";
  await check("http redirects to https", http, { redirect: "manual", expect: (r) => r.status >= 300 && r.status < 400 && (r.headers.get("location") || "").startsWith("https:") });
}
await check("missing page gives 404", new URL(`/smoke-${Date.now()}`, site), { expect: (r) => r.status === 404 });
if (cms) await check("CMS admin page", new URL(adminPath, cms));

let failed = 0;
for (const r of results) { if (!r.ok) failed++; console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.label.padEnd(26)} ${r.detail}`); }
console.log(failed ? `${failed} check(s) failed` : "all checks passed");
process.exit(failed ? 1 : 0);
