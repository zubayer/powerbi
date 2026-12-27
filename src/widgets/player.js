// A step player for simplified screens. The learner presses the marked control, then sees what changed and why.
import { h, clear, inline, dataTable, card, code, announce } from '../ui.js'; import * as C from '../charts.js';
export const SIM = 'Browser simulation';
const tag = () => h('span', { cls: 'sim', title: 'An original, simplified drawing for learning. It is not Power BI and not a screenshot.' }, SIM);
/** Draws one screen. hot: label of the control to press; onHot: what pressing does. */
export function screen(blocks, hot, onHot) {
  let used = false; const ctl = (t, cls = '', on) => { const is = hot === t && !used; if (is) used = true; return is && onHot ? h('button', { type: 'button', cls: `ctl hot ${cls}`, onClick: onHot }, on ? '✓ ' : '', t, h('span', { cls: 'sr' }, ' (press this)')) : h('span', { cls: `ctl ${cls}${is ? ' hot' : ''}` }, on ? '✓ ' : '', t); };
  return blocks.map(b => { switch (b.k) {
    case 'ribbon': return h('div', { cls: 'scr-ribbon' }, h('div', { cls: 'scr-tab' }, b.tab), h('div', { cls: 'scr-items' }, b.items.map(x => ctl(x))));
    case 'panel': return h('div', { cls: 'scr-box' }, h('div', { cls: 'scr-t' }, b.title), h('div', { cls: 'scr-list' }, b.items.map(x => ctl(x, 'line', b.on.includes(x)))));
    case 'dialog': return h('div', { cls: 'scr-box' }, h('div', { cls: 'scr-t' }, b.title), h('dl', { cls: 'scr-form' }, b.rows.map(([l, v]) => h('div', null, h('dt', null, l), h('dd', null, ctl(v, 'val'))))), b.buttons.length ? h('div', { cls: 'scr-items' }, b.buttons.map(x => ctl(x, 'push'))) : null);
    case 'grid': { const rows = b.rows && new Set(b.rows), cells = b.cells || []; return h('div', null, b.types ? h('div', { cls: 'scr-types' }, b.t.columns.map((c, i) => [c, b.types[i]]).filter(x => x[1]).map(([c, t]) => hot === c && onHot ? h('span', null, h('span', { cls: 'ty' }, t), ' ', ctl(c)) : h('span', null, h('span', { cls: 'ty' }, t), ' ' + c))) : null, dataTable(b.t, { download: false, highlight: rows ? (_, i) => rows.has(i) ? true : b.fade ? false : null : null, mark: (i, c) => c === b.col || cells.some(x => x[0] === i && x[1] === c) })); }
    case 'kpis': return h('div', { cls: 'cards' }, b.items.map(x => card(...x)));
    case 'chart': return C[b.kind]({ w: 430, ...b.o });
    case 'links': return h('div', { cls: 'scr-links' }, b.pairs.map(([a, z, on]) => h('div', { cls: on === false ? 'off' : '' }, ctl(a), h('span', { cls: 'rel' }, on === false ? 'not connected' : [h('b', null, '*'), ' many to one ', h('b', null, '1')]), ctl(z))));
    case 'msg': return h('div', { cls: b.tone === 'warn' ? 'fb bad' : b.tone === 'ok' ? 'fb good' : 'note', html: inline(b.t) });
    case 'fx': return code(b.t, 'dax', b.label || 'Formula bar');
    default: return ''; } });
}
/** demo: {title, start:[blocks], steps:[{act, hot, after, why}]}. ctx: {value, onInput, motion:{get,set}} */
export function player(el, demo, ctx = {}) {
  const n = demo.steps.length, last = n * 2 - 1; let pos = Math.min(last, Math.max(0, ctx.value | 0)), timer = null;
  const os = matchMedia('(prefers-reduced-motion: reduce)').matches, still = () => os || ctx.motion?.get() === 'reduce';
  const cap = h('p', { cls: 'pl-cap', 'aria-live': 'polite' }), count = h('strong'), panes = h('div', { cls: 'pl-panes' });
  const stop = () => { clearInterval(timer); timer = null; paintPlay(); }, move = (d, focus) => { const p = Math.min(last, Math.max(0, pos + d)); if (p === pos) { stop(); return; } pos = p; ctx.onInput?.(pos); draw(focus); if (pos === last) stop(); };
  const btn = (t, f, cls = '') => h('button', { type: 'button', cls: 'btn ' + cls, onClick: f }, t);
  const back = btn('Back', () => { stop(); move(-1); }), next = btn('Next', () => { stop(); move(1); }, 'primary'), again = btn('Replay', () => { stop(); pos = 0; ctx.onInput?.(0); draw(); }), play = btn('Play', () => { if (timer) return stop(); if (pos === last) { pos = 0; draw(); } timer = setInterval(() => { if (!box.isConnected) return clearInterval(timer); move(1); }, 6000); paintPlay(); announce('Playing. Press Pause to stop.'); });
  const paintPlay = () => { play.textContent = timer ? 'Pause' : 'Play'; play.disabled = still(); note.textContent = still() ? 'Reduced motion is on, so nothing moves by itself. Use Next and Back.' : ''; };
  const note = h('span', { cls: 'muted small' }), rm = h('input', { type: 'checkbox', checked: still(), disabled: os, onChange: e => { stop(); ctx.motion?.set(e.target.checked ? 'reduce' : 'auto'); paintPlay(); } });
  function draw(focus) {
    const i = pos >> 1, done = pos % 2 === 1, s = demo.steps[i], before = i ? demo.steps[i - 1].after : demo.start; count.textContent = `Step ${i + 1} of ${n}`;
    clear(cap).append(h('strong', null, done ? 'What changed: ' : 'Do this: '), h('span', { html: inline(done ? s.why : s.act) })); clear(panes); panes.className = 'pl-panes' + (done ? ' done' : '');
    panes.append(h('section', { cls: 'pane before', 'aria-label': 'Before the action' }, h('h4', null, 'Before'), screen(before, s.hot, done ? null : () => { stop(); move(1, true); })));
    if (done) { const cmp = btn('Compare with before', () => { const on = panes.classList.toggle('both'); cmp.textContent = on ? 'Hide before' : 'Compare with before'; }, 'small cmpb'); panes.append(h('section', { cls: 'pane after', 'aria-label': 'After the action' }, h('h4', null, 'After'), screen(s.after)), cmp); }
    back.disabled = pos === 0; next.disabled = pos === last; if (focus) next.disabled ? again.focus() : next.focus({ preventScroll: true }); else if (document.activeElement === document.body && ctx.moved) again.focus({ preventScroll: true }); ctx.moved = true;
  }
  const box = h('div', { cls: 'lab player', role: 'group', 'aria-label': `Demonstration: ${demo.title}`, onKeydown: e => { if (e.target.matches('input,select,textarea') || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowRight') { e.preventDefault(); stop(); move(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); stop(); move(-1); } } },
    h('div', { cls: 'lab-h' }, h('strong', null, demo.title), tag()), h('div', { cls: 'pl-top' }, count, cap), panes, h('div', { cls: 'row pl-ctl' }, back, next, again, play, h('label', { cls: 'small' }, rm, ' Reduced motion'), note),
    h('details', null, h('summary', null, 'Read all steps as text'), h('ol', null, demo.steps.map(s => h('li', null, h('span', { html: inline(s.act) }), ' ', h('span', { cls: 'muted', html: inline(s.why) }))))));
  draw(); paintPlay(); el.append(box); return { stop: () => clearInterval(timer), get: () => pos };
}
