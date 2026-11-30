// Motion audit: paste into the browser console with the section in view.
// Optional: set AUDIT_ROOT = '#my-section' first to limit it to one section.
(() => {
  const root = document.querySelector(window.AUDIT_ROOT || 'body');
  const rows = document.getAnimations({ subtree: true }).filter(a => {
    const t = a.effect && a.effect.target; return t && root.contains(t);
  }).map(a => {
    const t = a.effect.getComputedTiming(), k = a.effect.getKeyframes?.() || [];
    const el = a.effect.target, pseudo = a.effect.pseudoElement || '';
    return {
      element: (el.id ? '#' + el.id : el.tagName.toLowerCase() + (el.classList[0] ? '.' + el.classList[0] : '')) + pseudo,
      kind: a.constructor.name.replace('Animation', '') || 'Web',
      name: a.animationName || a.transitionProperty || '(script)',
      duration: Math.round(t.duration) + 'ms', delay: Math.round(t.delay) + 'ms',
      iterations: t.iterations, easing: a.effect.getTiming().easing || k.map(f => f.easing).find(Boolean) || 'linear',
      state: a.playState, ends: t.iterations === Infinity ? Infinity : Math.round(t.delay + t.duration * t.iterations)
    };
  });
  const flags = [];
  rows.forEach(r => {
    if (r.iterations === Infinity && r.state === 'running') flags.push(`LOOP running: ${r.element} ${r.name} (pause it when off screen)`);
    const m = String(r.easing).match(/cubic-bezier\(([^)]+)\)/); if (m && m[1].split(',').map(Number).some(v => v > 1)) flags.push(`OVERSHOOT: ${r.element} ${r.easing}`);
  });
  const finite = rows.filter(r => r.ends !== Infinity).map(r => r.ends);
  const total = finite.length ? Math.max(...finite) : 0;
  if (total > 1500) flags.push(`LONG sequence: ${total}ms from first frame to last (aim for under 1500ms)`);
  console.table(rows);
  console.log(`${rows.length} animations/transitions; sequence ${total}ms`);
  flags.length ? flags.forEach(f => console.warn(f)) : console.log('No flags: no running loops, no overshoot, sequence within budget.');
  return { count: rows.length, totalMs: total, flags };
})();
