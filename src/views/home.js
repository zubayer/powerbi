import { h, clear, dataTable, feedback, segmented, announce } from '../ui.js'; import { bars } from '../charts.js';
import { MODULES, LESSONS, CHECKPOINTS, nextItem } from '../../content/index.js';
import { store } from '../state.js';
import { dashState } from './build.js';
import { DUPLICATE_CASE } from '../../content/daily/days1.js';
import { todayBox } from './arena.js'; import { screensDone } from './screens.js';
import { currentDay, daysDone, daysStarted, dayList, PARTS } from './daily.js';
export const status = (kind, id) => { const r = store.peek(kind, id); return r.passed ? ['Passed', 'p'] : r.practiced ? ['Practiced', ''] : r.viewed ? ['Viewed', ''] : ['', '']; };
const counts = () => ({ l: LESSONS.filter(l => store.peek('lessons', l.id).passed).length, c: CHECKPOINTS.filter(c => store.peek('checkpoints', c.id).passed).length });
function resume() { const n = nextItem(store), started = Object.keys(store.state.lessons).length > 0; return { n, started }; }
const SHIFTQ = { columns: ['Shift', 'Units', 'Defects'], rows: [['A', 100, 5], ['B', 900, 18]], name: "Yesterday's production" };
/** The small question beside the main action. One example for each situation. */
function question(kind) {
  const fb = h('div', { role: 'status' }), ask = (t, opts) => [h('p', null, h('strong', null, t)), h('div', { cls: 'row' }, opts.map(([l, ok, msg]) => h('button', { type: 'button', cls: 'btn', onClick: () => feedback(fb, { ok, msg }) }, l))), fb];
  if (kind === 'dup') { const { before: b, after: a } = DUPLICATE_CASE, tot = t => t.rows.reduce((x, r) => x + r[2], 0); return h('div', { cls: 'lab' }, h('h2', null, 'One run appears twice'), h('div', { cls: 'two' }, dataTable(b, { download: false, highlight: r => r[0] === 'RUN102' ? true : null }), dataTable(a, { download: false, highlight: r => r[0] === 'RUN102' ? true : null })), ask('What happens to the total downtime if both rows of RUN102 stay?', [['It stays the same', false, `The sum does not know that both rows are one run. It shows ${tot(b)} minutes, but the line stopped for ${tot(a)}.`], ['It is 8 minutes too high', true, `${b.rows.length} rows give ${tot(b)} minutes, and ${a.rows.length} rows give ${tot(a)}. Look at both rows and ask why the ID repeats before you remove one. A repeated ID is not always a duplicate.`]])); }
  return h('div', { cls: 'lab' }, h('h2', null, 'Which shift should the quality engineer investigate first?'), dataTable(SHIFTQ, { download: false }), h('p', { cls: 'muted small' }, 'Defects counts defective units, once per unit.'), ask('Choose one:', [['Shift A', true, 'Shift A has fewer defective units, but 5 of its 100 units failed. That is 5%. Shift B failed 18 of 900, which is 2%. A has the higher **rate** and B the higher **count**.'], ['Shift B', false, 'Shift B has the higher **count**, 18 against 5. But it made nine times as many units. Per 100 units, A fails 5 and B fails 2.']]));
}
/** One chart of the data that the current session uses. */
function glance(D) {
  const t = D.glance || D.tables[0], c = t.columns.map((_, i) => i).filter(i => i && t.rows.some(r => typeof r[i] === 'number')).at(-1), name = t.columns[c].replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase(), text = t.rows.some(r => typeof r[c] === 'string');
  return h('div', { cls: 'lab' }, h('h2', { cls: 'h3' }, 'The data of this session'), bars({ title: `${name[0].toUpperCase() + name.slice(1)}`, sub: text ? 'One value is stored as text' : null, data: t.rows.map(r => ({ label: r[0], value: typeof r[c] === 'number' ? r[c] : null })), fmt: '#,0.##', exact: true, w: 480 }));
}
export function home(el) {
  const { n } = resume(), lessons = Object.keys(store.state.lessons).length > 0, firstTime = !lessons && !daysStarted(), mode = store.state.plan.mode || (lessons ? 'full' : 'daily'), due = store.due(), box = h('div');
  const draw = (m, focus) => {
    clear(box); const D = currentDay(), rec = D && store.peek('days', D.id), first = firstTime && m === 'daily', reviews = due.length ? h('p', null, h('a', { href: '#/review' }, `${due.length} review${due.length > 1 ? 's are' : ' is'} due today.`)) : null; let left, right;
    if (m === 'daily') {
      left = [h('h1', { tabindex: -1 }, first ? 'A line has a quality problem. Where do you look first?' : D ? D.title : 'You finished all 20 sessions'),
        first ? h('p', { cls: 'lede' }, 'Learn Power BI with one factory story. Ten minutes a day, for 20 days, in this browser. You need no experience, no Windows computer and no account.') : D ? h('p', { cls: 'lede' }, D.objective) : h('p', { cls: 'lede' }, 'Your report is ready. Print it, or practice any session again.'),
        h('p', { cls: 'dayhead' }, D ? h('span', null, `Day ${D.n} of 20`) : null, D ? h('span', null, 'About 10 minutes') : null, h('span', null, `${daysDone()} finished`), D && rec.viewed ? h('span', null, `Step ${Math.min(rec.step, 5) + 1} of 6: ${PARTS[Math.min(rec.step, 5)]}`) : null),
        h('p', null, h('a', { cls: 'btn primary big', href: D ? `#/daily/${D.n}${rec.viewed ? '/' + (Math.min(rec.step, 5) + 1) : ''}` : '#/report' }, D ? `${rec.viewed ? 'Resume' : 'Start'} Day ${D.n}` : 'Open your report')), reviews];
      right = first ? question('shift') : D?.id === 'd03' ? question('dup') : D ? glance(D) : question('shift');
    } else {
      left = [h('h1', { tabindex: -1 }, lessons ? 'Welcome back to the line' : 'The full Power BI course'), h('p', { cls: 'lede' }, lessons ? `You have passed ${counts().l} of ${LESSONS.length} lessons and ${counts().c} of ${CHECKPOINTS.length} checkpoints.` : `${MODULES.length} modules with ${LESSONS.length} lessons. Every formula is explained, tried in the browser, then built in Power BI Desktop.`),
        n ? [h('p', null, h('strong', null, lessons ? 'Next: ' : 'First objective: '), n.title, '. ', h('span', { cls: 'muted' }, `About ${n.minutes} minutes.`)), h('p', null, h('a', { cls: 'btn primary big', href: n.href }, lessons ? 'Resume' : 'Start the first lesson'))] : h('p', null, h('a', { cls: 'btn primary big', href: '#/projects' }, 'All lessons passed. Open the projects')), reviews];
      right = question(n?.id === 'm02-l2' ? 'dup' : 'shift');
    }
    box.append(h('div', { cls: 'case' }, h('div', null, left), right));
    box.append(todayBox());
    if (m === 'daily') box.append(h('section', { cls: 'syll' }, h('h2', null, 'Your 20 days'), dayList()));
    const syl = h('section', { cls: 'syll' }); if (m === 'daily') syl.append(h('h2', null, 'Full course'), h('p', { cls: 'muted' }, 'Longer lessons with steps for Power BI Desktop. Your place in the course is kept separately.')); pathList(syl); box.append(syl);
    const d = dashState(); box.append(h('section', { cls: 'choose' }, h('h2', null, 'More to use at any time'), h('ul', { cls: 'tiles' }, [
      ['Your one-page report', 'It grows with the daily sessions. Print it or save it as a file.', 'Open the report', '#/report'],
      ['Picture guide', screensDone() ? `${screensDone()} of 9 chapters done. Learn the real screens, one picture and one click at a time.` : 'See the screens of the online Power BI Service before you open them. One picture and one click at a time.', 'Open the picture guide', '#/screens'],
      ['Report Studio', 'Build visuals by hand on a report page. Your first chart takes a few minutes.', 'Open the Studio', '#/studio', ['Practice dashboard', '#/service']],
      ['Build a dashboard', d.finished ? 'You finished all steps. Open them again at any time.' : d.started ? `Stage ${d.next + 1} is next. ${d.steps} of ${d.total} steps done.` : 'One click at a time in Power BI Desktop, from an empty file to a finished page. About 3 hours.', d.started && !d.finished ? 'Continue building' : 'Open the walkthrough', d.finished ? '#/build' : d.started ? d.href : '#/build'],
      ['Look something up', 'Plain explanations of every term, and all files and formulas to download.', 'Open the glossary', '#/glossary', ['Downloads', '#/library']]].map(([t, x, a, u, more]) => h('li', { cls: 'tile' }, h('h3', null, t), h('p', null, x), h('a', { cls: 'btn', href: u }, a), more ? h('a', { href: more[1] }, more[0]) : null)))));
    if (focus) announce(m === 'daily' ? '10-minute plan selected' : 'Full course selected');
  };
  el.append(h('div', { cls: 'mode' }, segmented('How do you want to learn?', [['daily', '10-minute plan'], ['full', 'Full course']], mode, m => { store.setPlan({ mode: m }); draw(m, true); })), box); draw(mode);
}
export function path(el) { el.append(h('h1', { tabindex: -1 }, 'Learning path')); const c = counts(), D = currentDay(); el.append(h('p', { cls: 'links3' }, h('a', { href: '#/daily' }, D ? `10-minute plan: Day ${D.n} of 20 is next` : '10-minute plan: finished'), h('a', { href: '#/build' }, 'Build a dashboard in Power BI Desktop'), h('a', { href: '#/glossary' }, 'Glossary')), h('h2', null, 'Full course')); el.append(h('p', { cls: 'lede' }, `${MODULES.length} modules, ${LESSONS.length} lessons and ${CHECKPOINTS.length} checkpoints. Follow the order, or open anything you need.`), h('p', { cls: 'muted' }, `${c.l} lessons and ${c.c} checkpoints passed`), h('div', { cls: 'bar-p', role: 'img', 'aria-label': `${c.l + c.c} of ${LESSONS.length + CHECKPOINTS.length} passed` }, h('i', { style: { width: (c.l + c.c) / (LESSONS.length + CHECKPOINTS.length) * 100 + '%' } })), h('p')); pathList(el, true); return { title: 'Learning path' }; }
function pathList(el, all) {
  const { n } = resume(), at = Math.max(0, MODULES.findIndex(m => n && n.module === m.id)), from = all ? 0 : Math.min(at, MODULES.length - 3), shown = all ? MODULES : MODULES.slice(from, from + 3); if (!all) el.append(h('h3', null, at ? 'Your lessons now' : 'The first lessons'));
  el.append(h('ol', { cls: 'path' }, shown.map((m, k) => { const i = from + k; const items = [...m.lessons.map(l => ['lessons', l, '#/lesson/' + l.id]), ['checkpoints', m.checkpoint, '#/checkpoint/' + m.checkpoint.id]]; const done = items.every(([k, x]) => store.peek(k, x.id).passed), now = n && n.module === m.id; return h('li', { cls: (done ? 'alldone ' : '') + (now ? 'now' : '') }, h('div', { cls: 'stn', 'aria-hidden': 'true' }, i + 1), h('div', null, h('h3', null, h('span', { cls: 'sr' }, `Module ${i + 1}: `), m.title), h('p', { cls: 'muted' }, m.blurb), all || now ? h('ul', { cls: 'les' }, items.map(([k, x, href]) => { const s = status(k, x.id); return h('li', null, h('a', { href, cls: k === 'checkpoints' ? 'cp' : null }, h('span', null, k === 'checkpoints' ? 'Checkpoint: ' : '', x.title), h('span', { cls: 'st' }, `${x.minutes} min`), h('span', { cls: 'st ' + s[1] }, s[0] ? (s[1] ? '✓ ' : '') + s[0] : ''))); })) : h('details', null, h('summary', null, `${m.lessons.length} lessons and a checkpoint`), h('ul', { cls: 'les' }, items.map(([k, x, href]) => { const s = status(k, x.id); return h('li', null, h('a', { href, cls: k === 'checkpoints' ? 'cp' : null }, h('span', null, k === 'checkpoints' ? 'Checkpoint: ' : '', x.title), h('span', { cls: 'st' }, `${x.minutes} min`), h('span', { cls: 'st ' + s[1] }, s[0]))); }))))); })));
  if (!all) el.append(h('p', null, h('a', { cls: 'btn', href: '#/learn' }, `See all ${MODULES.length} modules`)));
}
