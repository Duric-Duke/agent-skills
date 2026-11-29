// check-devices.mjs: opens pages on 8 phone, tablet and desktop sizes with true mobile emulation
// (mobile viewport, touch, pixel ratio) and reports, per page and device:
//   OVERFLOW  the page scrolls sideways (lists the elements that stick out)
//   SMALL     links/buttons under 40px tall or wide (a card or row made fully clickable with a
//             stretched ::after still shows its title link here; that is expected)
//   TINY      text under 12.5px
// Exit code 1 when any page overflows, so it can run in CI.
//
// Usage (Node 20+, Chrome or any Chromium browser installed):
//   node --experimental-websocket check-devices.mjs <base-url> [path ...]
//   node --experimental-websocket check-devices.mjs http://localhost:3000 / /about/ /contact/
// Set CHROME=/path/to/chrome if Chrome is not in the usual place. Node 22+ needs no flag.
import { spawn } from "node:child_process"; import { mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path";
const base = process.argv[2] || "http://localhost:3000";
const pagesArg = process.argv.slice(3);
const CHROME = process.env.CHROME || {
  darwin: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  win32: "C:/Program Files/Google/Chrome/Application/chrome.exe",
}[process.platform] || "google-chrome";
const devices = [
  ["phone-360", 360, 740, 3, true], ["phone-390", 390, 844, 3, true], ["phone-landscape", 844, 390, 3, true],
  ["tablet-768", 768, 1024, 2, true], ["tablet-1024", 1024, 1366, 2, true], ["tablet-landscape", 1180, 820, 2, true],
  ["laptop-1280", 1280, 800, 1, false], ["desktop-1920", 1920, 1080, 1, false],
];
const pages = pagesArg.length ? pagesArg : ["/"];
const chrome = spawn(CHROME, ["--headless=new","--disable-gpu","--hide-scrollbars","--remote-debugging-port=9340",`--user-data-dir=${mkdtempSync(join(tmpdir(), "cdp-"))}`,"about:blank"],{stdio:"ignore"});
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms)); await sleep(1500);
const tabs=await (await fetch("http://127.0.0.1:9340/json")).json(); const ws=new WebSocket(tabs.find(t=>t.type==="page").webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
let id=0; const p={}; ws.onmessage=m=>{const d=JSON.parse(m.data); if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id];}};
const send=(method,params={})=>new Promise(r=>{p[++id]=r;ws.send(JSON.stringify({id,method,params}));});
const ev=async e=>(await send("Runtime.evaluate",{expression:e,returnByValue:true})).result?.value;
await send("Page.enable");
const report = [];
for (const [name, w, h, dpr, mobile] of devices) {
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: dpr, mobile });
  await send("Emulation.setTouchEmulationEnabled", { enabled: mobile, maxTouchPoints: mobile ? 5 : 0 });
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  for (const path of pages) {
    await send("Page.navigate", { url: base + path }); await sleep(1600);
    const r = await ev(`(() => {
      const vw = document.documentElement.clientWidth;
      const over = [...document.querySelectorAll('body *')].filter(e => { const b = e.getBoundingClientRect(); if (!b.width) return false;
        let a = e.parentElement; while (a) { const s = getComputedStyle(a); if (/(hidden|clip|auto|scroll)/.test(s.overflowX)) return false; a = a.parentElement; }
        return b.right > vw + 1 || b.left < -1; }).slice(0, 4).map(e => e.tagName.toLowerCase() + '.' + String(e.className).slice(0, 40) + ' r=' + Math.round(e.getBoundingClientRect().right));
      const vis = (e) => { const s = getComputedStyle(e); const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && s.visibility !== 'hidden'; };
      const small = [...document.querySelectorAll('a, button, summary, [role=button]')].filter(vis).filter(e => {
        const b = e.getBoundingClientRect(); const inline = getComputedStyle(e).display === 'inline' && e.closest('p, dd, li') && e.closest('p');
        return !inline && (b.height < 40 || b.width < 40); }).slice(0, 6).map(e => (e.textContent.trim() || e.getAttribute('aria-label') || '').slice(0, 24) + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height));
      const tiny = [...document.querySelectorAll('p, li, a, span, dt, dd, figcaption, h1, h2, h3, button, summary, time')].filter(vis).filter(e => e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12.5)
        .slice(0, 4).map(e => e.textContent.trim().slice(0, 20) + ' ' + getComputedStyle(e).fontSize);
      return { scroll: document.documentElement.scrollWidth, vw, over, small, tiny, h1: Math.round(document.querySelector('h1')?.getBoundingClientRect().height || 0) };
    })()`);
    const bad = r.scroll > r.vw || r.over.length;
    report.push({ device: name, path, ...r, bad });
  }
}
for (const r of report) if (r.bad || r.small.length || r.tiny.length) console.log(r.device.padEnd(16), r.path.padEnd(22), r.bad ? `OVERFLOW ${r.scroll}>${r.vw} ${r.over.join(' | ')}` : '', r.small.length ? 'SMALL: ' + r.small.join(' | ') : '', r.tiny.length ? 'TINY: ' + r.tiny.join(' | ') : '');
console.log('checked', report.length, 'page/device pairs; overflow on', report.filter(r => r.bad).length);
process.exitCode = report.some(r => r.bad) ? 1 : 0;
ws.close(); chrome.kill();
