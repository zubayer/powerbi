// The guidance strip of a guided build: it names the next result, marks the next control and moves on when the report has that result.
import { h, clear, inline, announce } from '../ui.js';
/** Follows a list of goals. A goal with latch stays done once it was reached, because later steps change it back. */
export function tracker(goals, seen = []) { const T = { goals, seen: goals.map((_, i) => !!seen[i]), done: goals.map(() => false), update(E) { let before = true; goals.forEach((g, i) => { if (g.latch) { if (!T.seen[i] && before && g.ok(E)) T.seen[i] = true; T.done[i] = T.seen[i]; } else T.done[i] = !!g.ok(E); before &&= T.done[i]; }); return T; }, next: () => T.done.indexOf(false), all: () => T.done.every(Boolean) }; return T; }
export const latch = g => ({ ...g, latch: true });
/** Draws the strip. o: {title, onDone(), hidden} . It is updated after every change of the canvas. */
export function strip(el, T, o = {}) {
  const box = h('section', { cls: 'st-coach', 'aria-label': 'Guidance' }), line = h('p', { cls: 'st-now', role: 'status' }), prog = h('span', { cls: 'muted small' }), help = h('p', { cls: 'small', hidden: true }), list = h('ol', { cls: 'st-goals' }); let last = -2, open = true, fired = false;
  const tog = h('button', { type: 'button', cls: 'btn small', onClick: () => { open = !open; body.hidden = !open; tog.textContent = open ? 'Hide guidance' : 'Show guidance'; box.classList.toggle('off', !open); o.onToggle?.(open); } }, 'Hide guidance'), hb = h('button', { type: 'button', cls: 'btn small', onClick: () => { help.hidden = !help.hidden; } }, 'Something went wrong?'), body = h('div', null, line, help, h('div', { cls: 'st-coach-f' }, hb, h('details', null, h('summary', null, 'See all steps'), list)));
  box.append(h('div', { cls: 'st-coach-h' }, h('strong', null, o.title || 'Do this'), prog, tog), body); el.append(box);
  const paint = () => { const n = T.next(), g = T.goals[n]; prog.textContent = `${T.done.filter(Boolean).length} of ${T.goals.length} done`; clear(list).append(...T.goals.map((q, i) => h('li', { cls: T.done[i] ? 'ok' : i === n ? 'now' : null }, h('span', { html: inline(q.say) }), T.done[i] ? h('span', { cls: 'sr' }, ' (done)') : null)));
    if (n !== last) { last = n; help.hidden = true; clear(line).append(n < 0 ? h('strong', null, o.finished || '✓ All steps are done.') : h('span', { html: inline(g.say) })); hb.hidden = n < 0; help.textContent = g?.help || o.help || 'Press Undo in the toolbar until the report looks right again. Then follow the marked control.'; } if (n < 0 && !fired) { fired = true; announce('All steps are done'); o.onDone?.(); } };
  return { paint, box, open: () => open };
}
