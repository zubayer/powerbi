// The picture guide: one labelled drawing for each step ("Show me"), then the same screens without labels ("Let me try").
import { h, clear, inline, feedback, segmented, announce } from '../ui.js'; import { store } from '../state.js';
import { CHAPTERS, CHECKED, chapterUrl } from '../../content/screens/index.js'; import { dash } from '../../content/screens/draw.js'; import { FILE } from '../../content/daily/workbook.js';
import { render } from '../screens/scene.js';
const key = c => 'screens:' + c.id, done = c => !!store.state.drills[key(c)]?.solved, plain = s => s.replace(/\*\*/g, '');
export const screensDone = () => CHAPTERS.filter(done).length;
const SIM = () => h('p', { cls: 'st-sim' }, h('strong', null, 'Drawing. '), 'This is not a Microsoft screenshot. Positions are simplified, and your screen can look different.');
const P = t => h('p', { html: inline(t) });
const real = c => h('p', { cls: 'small muted' }, 'To see the real screen: ', h('a', { href: chapterUrl(c), target: '_blank', rel: 'noopener' }, `Microsoft Learn: ${c.src[0]}`), `. Checked on ${CHECKED}.`);
/** In a close-up, only places whose number is in the picture are explained. */
const inView = (sc, s, near) => near ? s.marks.filter(id => { const p = sc.parts.get(id), [x, y, w, h] = s.zoom; return p.x >= x - 1 && p.y >= y - 1 && p.x < x + w - 30 && p.y < y + h - 30; }) : s.marks;
const legend = (sc, s, marks = s.marks) => h('ol', { cls: 'k-legend' }, marks.map(id => { const p = sc.parts.get(id); return h('li', { cls: id === s.hit ? 'hit' : null }, h('div', null, h('strong', null, p.name), id === s.hit ? h('span', { cls: 'k-here' }, 'Select this') : null, h('br'), p.what)); }));
const help = s => s.alt ? h('details', { cls: 'k-alt' }, h('summary', null, 'My screen looks different'), P(s.alt)) : null;
function ask(c) { const [q, opts] = c.ask, fb = h('div', { role: 'status' }); return h('section', { cls: 'lab k-ask' }, h('h2', { cls: 'h3' }, 'Quick check'), h('p', null, q), h('div', { cls: 'row' }, opts.map(([t, ok, msg]) => h('button', { type: 'button', cls: 'btn', onClick: () => feedback(fb, { ok, msg }) }, t))), fb); }
const crumbs = (...k) => h('p', { cls: 'crumbs' }, h('a', { href: '#/practice' }, 'Practice'), ' / ', k.length ? [h('a', { href: '#/screens' }, 'Picture guide'), ...k] : 'Picture guide');

function overview(el) {
  const n = screensDone(), next = CHAPTERS.findIndex(c => !done(c)), i = Math.max(0, next), started = n > 0;
  el.append(crumbs(), h('h1', { tabindex: -1 }, 'Picture guide to the Power BI Service'), h('p', { cls: 'lede' }, 'Learn the screens before you open the real ones. Each step is one picture and one click. You need no account.'),
    h('div', { cls: 'k-over' }, h('div', null, h('h2', null, 'What you will make'), h('p', null, 'You start with an Excel table of 15 production runs. You end with this dashboard for the morning meeting.'), h('ol', null, ['Look at the picture with numbers.', 'Do the same clicks on a picture without numbers.', 'If you have an account, repeat it in the real Service with the same file.'].map(t => h('li', null, t))), h('p', null, h('a', { cls: 'btn primary big', href: `#/screens/${i + 1}` }, n === CHAPTERS.length ? 'Start again' : started ? `Continue with chapter ${i + 1}` : 'Start chapter 1'))), h('figure', { cls: 'k-fig' }, render(dash({ tiles: 3, moved: true, title: 'Downtime on 6 Jan 2025, minutes' }), { mode: 'show' }))), SIM(),
    h('h2', null, 'Nine chapters'), h('p', { cls: 'muted' }, `${n} of ${CHAPTERS.length} done by yourself.`), h('ol', { cls: 'les k-list' }, CHAPTERS.map((c, k) => h('li', null, h('a', { href: `#/screens/${k + 1}` }, h('span', null, h('strong', null, `${k + 1}. ${c.title}`), h('br'), h('span', { cls: 'small muted' }, c.goal)), h('span', { cls: 'st' }, `${c.steps.length} steps`), h('span', { cls: 'st' + (done(c) ? ' p' : '') }, done(c) ? '✓ Done' : ''))))),
    h('p', { cls: 'row' }, h('a', { cls: 'btn', href: '#/screens/all' }, 'All pictures on one page, to print'), h('a', { href: 'datasets/' + FILE, download: '' }, 'Download the practice workbook')));
  return { title: 'Picture guide' };
}
function all(el) {
  el.append(crumbs(' / All pictures'), h('h1', { tabindex: -1 }, 'All steps with pictures'), SIM(), h('p', { cls: 'row k-noprint' }, h('button', { type: 'button', cls: 'btn primary', onClick: () => { const r = document.documentElement, t = r.dataset.theme; r.dataset.theme = 'light'; addEventListener('afterprint', () => { r.dataset.theme = t; }, { once: true }); print(); } }, 'Print or save as PDF')));
  CHAPTERS.forEach((c, k) => el.append(h('section', { cls: 'k-chap' }, h('h2', null, `${k + 1}. ${c.title}`), h('p', null, c.goal), c.note ? h('div', { cls: 'note', html: inline(c.note) }) : null, c.steps.map((s, i) => { const sc = s.scene(); return h('article', { cls: 'k-print' }, h('figure', { cls: 'k-fig' }, render(sc, { mode: 'show', marks: s.marks, hit: s.hit })), h('div', null, h('h3', null, `Step ${k + 1}.${i + 1}`), P(s.act), h('p', { cls: 'expect' }, plain(s.see)), legend(sc, s), s.alt ? h('p', { cls: 'small', html: '<strong>If your screen differs:</strong> ' + inline(s.alt) }) : null)); }), real(c))));
  return { title: 'All steps with pictures' };
}
export function view(el, [sub, how]) {
  if (sub === 'all') return all(el); const n = +sub, c = CHAPTERS[n - 1]; if (!c) return overview(el);
  let mode = how === 'try' ? 'try' : 'show', at = 0, close = null, miss = 0, helped = 0, last = null; const small = () => innerWidth < 760, box = h('div');
  const nextLink = cls => CHAPTERS[n] ? h('a', { cls, href: `#/screens/${n + 1}` }, `Next chapter: ${CHAPTERS[n].title}`) : h('a', { cls, href: '#/service' }, 'Pin real visuals in the practice workspace');
  const move = (to, focus = true) => { at = to; miss = 0; close = null; draw(focus); };
  const setMode = m => { mode = m; last = null; helped = 0; history.replaceState(null, '', `#/screens/${n}${m === 'try' ? '/try' : ''}`); tabs(); move(0, false); };
  function tabs() { clear(seg).append(segmented('How do you want to work?', [['show', 'Show me'], ['try', 'Let me try']], mode, setMode)); }
  function draw(focus) {
    clear(box); if (at >= c.steps.length) return finish(focus);
    const s = c.steps[at], sc = s.scene(), show = mode === 'show', near = close ?? (show && small()), marks = inView(sc, s, near), fb = h('div', { role: 'status', cls: 'k-fb' }), fig = h('figure', { cls: 'k-fig' + (near ? '' : ' wide') + (show ? '' : ' try'), tabindex: near ? null : 0, role: 'region', 'aria-label': 'Picture of the screen' }), paint = reveal => { clear(fig).append(render(sc, { mode, hit: s.hit, marks, zoom: s.zoom, close: near, reveal, onPick })); };
    const showMe = () => { if (miss < 99) helped++; miss = 99; paint(true); fb.className = 'k-fb'; clear(fb).append(h('p', { cls: 'fb bad' }, h('strong', null, 'Here it is. '), 'Select the marked place to go on.')); if (!near && small()) { const p = sc.parts.get(s.hit); fig.scrollLeft = (p.x + p.w / 2) / 960 * fig.scrollWidth - fig.clientWidth / 2; } };
    function onPick(id, p) {
      if (id === s.hit) { last = s.see; if (at + 1 === c.steps.length) { store.state.drills[key(c)] = { solved: Date.now() }; store.save(); } move(at + 1); announce('Correct. ' + plain(s.see)); return; }
      if (miss >= 99) return; miss++; if (miss >= 3) return showMe();
      clear(fb).append(h('div', { cls: 'fb bad' }, h('strong', null, `✗ That is ${p.name}. `), p.what, miss === 2 ? h('p', null, h('strong', null, 'Hint: '), hint(sc.parts.get(s.hit))) : null));
    }
    paint();
    const head = h('h2', { cls: 'k-act', tabindex: -1 }, h('span', { cls: 'pn' }, at + 1), h('span', { html: inline(s.act) }));
    box.append(h('p', { cls: 'stepno' }, `Step ${at + 1} of ${c.steps.length}`), !show && last ? h('p', { cls: 'fb good k-last' }, h('strong', null, '✓ Correct. '), 'You should see now: ' + plain(last)) : '', head,
      h('div', { cls: 'k-step' }, h('div', null, fig, h('p', { cls: 'row k-tools' }, show ? h('button', { type: 'button', cls: 'btn small', onClick: () => { close = !near; draw(); } }, near ? 'Whole screen' : 'Close-up') : h('button', { type: 'button', cls: 'btn small', onClick: showMe }, 'Show me the place'), !near && small() ? h('span', { cls: 'small muted' }, 'Slide the picture sideways to see all of it.') : null)),
        h('div', { cls: 'k-side' }, fb, show ? [legend(sc, s, marks), h('p', { cls: 'expect' }, plain(s.see))] : h('p', { cls: 'muted' }, 'Select the right place on the picture. If you select something else, you learn what it is.'), help(s))),
      show ? h('div', { cls: 'navrow' }, h('button', { type: 'button', cls: 'btn', disabled: at === 0, onClick: () => move(at - 1) }, 'Back'), h('button', { type: 'button', cls: 'btn primary', onClick: () => at + 1 < c.steps.length ? move(at + 1) : setMode('try') }, at + 1 < c.steps.length ? 'Next step' : 'Now try it yourself')) : '');
    if (focus) { head.focus({ preventScroll: true }); if (box.getBoundingClientRect().top < 0 || small()) box.scrollIntoView(); }
  }
  function finish(focus) {
    const own = c.steps.length - helped, head = h('h2', { tabindex: -1 }, 'Chapter done'); box.append(head, h('p', { cls: 'fb good' }, h('strong', null, `✓ ${own} of ${c.steps.length} steps found without help. `), 'You should see now: ' + plain(c.steps.at(-1).see)), ask(c), h('div', { cls: 'row' }, nextLink('btn primary'), h('button', { type: 'button', cls: 'btn', onClick: () => setMode('try') }, 'Try this chapter again'))); if (focus) { head.focus({ preventScroll: true }); box.scrollIntoView({ block: 'nearest' }); }
  }
  const seg = h('div', { cls: 'k-mode' }); tabs();
  el.append(crumbs(` / Chapter ${n} of ${CHAPTERS.length}`), h('h1', { tabindex: -1 }, c.title), h('p', { cls: 'lede' }, c.goal), c.note ? h('div', { cls: 'note', html: inline(c.note) }) : '', c.file ? h('p', { cls: 'small' }, h('a', { href: 'datasets/' + FILE, download: '' }, 'Download production_starter.xlsx'), ' if you want to do the same in the real Service.') : '', seg, box, SIM(), real(c)); draw();
  return { title: c.title + ', picture guide' };
}
/** Where to look, in words, without naming the control. */
function hint(p) { const x = (p.x + p.w / 2) / 960, y = (p.y + p.h / 2) / 560, v = y < .34 ? 'top' : y > .67 ? 'bottom' : 'middle', s = x < .34 ? 'left' : x > .67 ? 'right' : 'center'; return `Look at the ${v === 'middle' && s === 'center' ? 'center' : v === 'middle' ? `${s} side` : s === 'center' ? `${v}, near the center` : `${v} ${s}`} of the screen.`; }
