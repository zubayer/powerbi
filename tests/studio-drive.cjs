// Helpers for the Studio tests. drive() presses the control that the guidance marks, so it follows the way of a learner.
// With inject it marks the next control from outside, so the lab does not count a hint.
module.exports = async (p, { max = 60, inject = false, box = '.st-hands' } = {}) => {
  if (inject) await p.evaluate(async () => { window.__hotOf = (await import(new URL('./src/views/hands.js', location.href.split('#')[0]).href)).hotOf; });
  for (let i = 0; i < max; i++) {
    await p.waitForTimeout(25);
    if (inject) await p.evaluate(() => {
      const H = [...document.querySelectorAll('.st-hands *')].find(x => x.hands)?.hands; if (!H) return; document.querySelectorAll('.hot').forEach(x => x.classList.remove('hot')); const vis = x => x && x.getClientRects().length && !x.closest('details:not([open]) > :not(summary)'), g = H.T.goals[H.T.update(H.E || H.A.get()).next()]; if (!g) return;
      let t, w; if (H.E) { const q = g.hot(H.E); t = [].concat(q.sel).map(s => H.E.root.querySelector(s)).find(vis); if (!t && q.pane) t = H.E.root.querySelector(`[data-pane="${q.pane}"]`); } else { const q = window.__hotOf(H.H.kind, H.A.root, g.want); [t, w] = Array.isArray(q) ? q : [q]; } if (t) { t.classList.add('hot'); if (w !== undefined) t.dataset.want = w; } document.body.dataset.say = g.say.replace(/\*\*/g, ''); });
    const hot = p.locator('.hot').first(); if (!await hot.count()) return i; const say = inject ? await p.evaluate(() => document.body.dataset.say || '') : await p.locator('.st-coach .st-now').innerText();
    const d = await hot.evaluate(e => ({ tag: e.tagName, k: e.dataset.k || e.dataset.f || '', slicer: e.classList.contains('t-slicer'), want: e.dataset.want, type: e.type }));
    if (d.tag === 'SELECT') { const o = await hot.evaluate(e => [...e.options].map(x => [x.value, x.text])); let v = d.want; if (v === undefined) v = (d.k === 'sort' ? o.find(x => say.includes(x[1].replace(/, .*/, '')) && say.includes(x[1].split(', ')[1])) : o.filter(x => x[1].length > 2 && say.includes(x[1])).at(-1) || o[1])[0]; await hot.selectOption(v); }
    else if (d.slicer && /Select .+ in the|^Clear/.test(say)) { const s = hot.locator('select'), t = /Select (.+?) in the/.exec(say)?.[1]; if (await s.count()) await s.selectOption(t ? { label: t } : ''); else if (t) await hot.getByRole('button', { name: t, exact: true }).click(); else await hot.locator('[aria-pressed=true]').click(); }
    else if (d.tag === 'g') await hot.dispatchEvent('click'); else if (/^v:v/.test(d.k)) await hot.click({ position: { x: 6, y: 6 } }); else await hot.click();
  }
  throw new Error('the guided steps never finished: ' + await p.locator(box).innerText().catch(() => ''));
};
