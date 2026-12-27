// Practice Arena: five questions a day, and the question bank.
import { h, clear, inline, dataTable, code, select, feedback } from '../ui.js'; import { store } from '../state.js'; import * as C from '../charts.js';
import { renderTask, answerView } from '../tasks.js'; import { gradePart } from '../grade.js'; import { byId } from '../../content/index.js';
import { QUESTIONS, BANK, TYPES, LEVELS, TOPICS, question } from '../../content/arena/index.js';
import { dayKey, openDay, isDone, daysPracticed, record, statusOf, isAnswer } from '../arena.js';
const A = () => store.state.arena, KINDS = Object.keys(TYPES), LABEL = { new: 'New', missed: 'Missed', solved: 'Solved' };
const meta = q => h('p', { cls: 'dayhead' }, h('span', null, TYPES[q.type]), h('span', null, q.topic), h('span', null, LEVELS[q.level]));
/** Everything that stands above the question itself. */
const material = q => [q.code ? code(q.code, 'dax', 'The formula') : null, (q.charts || []).map(c => C[c.kind]({ ...c.o })), (q.tables || []).map(t => dataTable(t, { download: false }))];
const takeaway = q => h('div', { cls: 'note' }, h('p', { html: `<strong>Remember.</strong> ${inline(q.rule)}` }), h('p', null, h('a', { href: '#/lesson/' + q.lesson }, 'Lesson: ' + byId(q.lesson).title)));
const plural = (n, t) => `${n} ${t}${n === 1 ? '' : 's'}`;

/** For the home page: the state of today without opening the set. */
export function todayBox() {
  const d = A().days[dayKey()], n = d ? d.r.filter(r => r !== null).length : 0, done = isDone(d), days = daysPracticed(A());
  return h('section', { cls: 'five', 'aria-labelledby': 'five-t' }, h('div', null, h('h2', { id: 'five-t', cls: 'h3' }, "Today's five"), h('p', null, done ? `Finished, ${d.r.filter(Boolean).length} of 5 right. New questions come tomorrow.` : n ? `${n} of 5 answered. Continue where you stopped.` : 'Five short questions: a chart, a number, a formula, an order and a mistake.', days ? h('span', { cls: 'muted' }, ` ${plural(days, 'day')} practiced.`) : null)), h('a', { cls: 'btn', href: done ? '#/arena/bank' : '#/arena' }, done ? 'Open the question bank' : n ? 'Continue' : 'Open the five questions'));
}
function week(key) {
  const [y, m, d] = key.split('-').map(Number); return h('ol', { cls: 'week' }, [6, 5, 4, 3, 2, 1, 0].map(back => { const t = new Date(y, m - 1, d - back, 12), ok = isDone(A().days[dayKey(t)]); return h('li', { cls: (ok ? 'on' : '') + (back ? '' : ' now') }, h('span', null, t.toLocaleDateString('en-GB', { weekday: 'short' })), h('b', null, ok ? '✓' : '·', h('span', { cls: 'sr' }, ok ? ' practiced' : back ? ' not practiced' : ' open'))); }));
}
function today(el) {
  const key = dayKey(), set = openDay(A(), key, QUESTIONS, KINDS), head = h('div'), box = h('div'); store.save();
  const paintHead = () => { const n = daysPracticed(A()); clear(head).append(h('div', { cls: 'streak' }, h('p', null, h('strong', null, plural(n, 'day') + ' practiced'), h('span', { cls: 'muted' }, ' A missed day does not set this back.')), week(key))); };
  const summary = focus => {
    const right = set.r.filter(Boolean).length; clear(box).append(h('h2', { tabindex: -1 }, `Today: ${right} of 5 right`), h('p', null, right === 5 ? 'All five are right at the first try.' : 'The missed questions wait in the question bank. You can repeat them there as often as you want.'),
      h('ul', { cls: 'les' }, set.ids.map((id, i) => { const q = question(id); return h('li', null, h('a', { href: '#/arena/bank/' + id }, h('span', null, q.title), h('span', { cls: 'st' }, TYPES[q.type]), h('span', { cls: 'st' + (set.r[i] ? ' p' : '') }, set.r[i] ? '✓ Right' : '✗ Missed'))); })),
      h('div', { cls: 'row' }, h('a', { cls: 'btn primary', href: '#/arena/bank' }, 'Open the question bank'), h('a', { cls: 'btn', href: '#/' }, 'Home')), h('p', { cls: 'muted' }, 'New questions come tomorrow.')); if (focus) box.querySelector('h2').focus();
  };
  const step = focus => {
    const i = set.r.indexOf(null); if (i < 0) return summary(focus); const q = question(set.ids[i]); let val; const part = q.part;
    const task = renderTask({ parts: [part] }, { exam: true, drafts: { get: () => undefined, set: (_, v) => { val = v; } } }), fb = h('div', { role: 'status' }), verdict = h('div', { cls: 'verdict' }, fb), after = h('div');
    const answer = () => { const r = gradePart(part, val); if (!isAnswer(part, val, r)) { clear(fb).className = 'fb err'; fb.append(h('strong', null, '! Not counted yet. '), h('span', { html: inline(part.type === 'order' && val == null ? 'Move at least one step first.' : part.type === 'dax' && (val ?? '____').includes('____') ? 'Replace the gap ____ in the formula first.' : r.msg) }), r.hint && part.type !== 'dax' ? h('p', { html: inline(r.hint) }) : ''); return; }
      set.r[i] = r.ok; record(A(), q.id, r.ok); store.save(); task.querySelectorAll('input,select,textarea,button').forEach(x => { x.disabled = true; }); go.remove();
      feedback(fb, r); if (!r.ok) fb.firstChild.textContent = '✗ Not right. '; clear(after).append(r.ok ? '' : h('div', { cls: 'solution' }, h('h3', { cls: 'h3' }, 'The answer'), answerView(part)), takeaway(q), h('div', { cls: 'row' }, next)); paintHead(); next.focus({ preventScroll: true }); fb.scrollIntoView({ block: 'nearest' }); };
    const next = h('button', { type: 'button', cls: 'btn primary', onClick: () => { step(true); scrollTo(0, 0); } }, i === 4 ? 'See the result' : 'Next question'), go = h('div', { cls: 'row' }, h('button', { type: 'button', cls: 'btn primary', onClick: answer }, 'Answer'), h('span', { cls: 'muted small' }, 'You have one try. The explanation follows.'));
    task.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input[type=text]')) { e.preventDefault(); answer(); } });
    clear(box).append(h('div', { cls: 'steps5', role: 'img', 'aria-label': `Question ${i + 1} of 5` }, set.r.map((r, k) => h('i', { cls: r === true ? 'ok' : r === false ? 'no' : k === i ? 'now' : '' }))), h('h2', { tabindex: -1 }, `${i + 1} of 5: ${q.title}`), meta(q), ...material(q).flat().filter(Boolean), task, go, verdict, after);
    if (focus) box.querySelector('h2').focus({ preventScroll: true });
  };
  el.append(h('h1', { tabindex: -1 }, "Today's five"), h('p', { cls: 'links3' }, h('a', { href: '#/arena/bank' }, 'Question bank'), h('a', { href: '#/practice' }, 'All practice tools')), head, box); paintHead(); step(); return { title: "Today's five" };
}

const F = { topic: '', type: '', level: '', status: '' }; // the filter stays while the app is open
const stat = q => statusOf(A(), q, store.state.drills), shown = () => BANK.filter(q => (!F.topic || q.topic === F.topic) && (!F.type || q.type === F.type) && (!F.level || q.level === +F.level) && (!F.status || stat(q) === F.status));
function bank(el) {
  const list = h('div', { role: 'status' }), bar = h('div');
  const draw = () => { const l = shown(); clear(list).append(h('p', { cls: 'muted' }, `${plural(l.length, 'question')}`), l.length ? h('ul', { cls: 'les bank' }, l.map(q => { const s = stat(q); return h('li', null, h('a', { href: q.href || '#/arena/bank/' + q.id }, h('span', null, q.title), h('span', { cls: 'st' }, `${q.type === 'lab' ? 'Practice case' : TYPES[q.type]}, ${q.topic}, ${LEVELS[q.level]}`), h('span', { cls: 'st' + (s === 'solved' ? ' p' : '') }, (s === 'solved' ? '✓ ' : s === 'missed' ? '✗ ' : '') + LABEL[s]))); })) : h('p', null, 'No question fits these filters. ', h('button', { type: 'button', cls: 'btn small', onClick: () => { Object.keys(F).forEach(k => F[k] = ''); filters(); draw(); } }, 'Clear the filters'))); };
  const pick = (k, label, opts) => select(label, [['', 'All'], ...opts], F[k], v => { F[k] = v; draw(); }), filters = () => clear(bar).append(h('div', { cls: 'slicers' }, pick('topic', 'Topic', TOPICS), pick('type', 'Type', [...Object.entries(TYPES), ['lab', 'Practice case']]), pick('level', 'Level', Object.entries(LEVELS)), pick('status', 'Status', Object.entries(LABEL))));
  const n = s => BANK.filter(q => stat(q) === s).length;
  el.append(h('h1', { tabindex: -1 }, 'Question bank'), h('p', { cls: 'lede' }, `${BANK.length} short exercises with hints and explanations. ${n('solved')} solved, ${n('missed')} missed.`), h('p', { cls: 'links3' }, h('a', { href: '#/arena' }, "Today's five"), h('a', { href: '#/practice' }, 'All practice tools')), bar, list); filters(); draw(); return { title: 'Question bank' };
}
function single(el, id) {
  const q = question(id); if (!q) { el.append(h('h1', { tabindex: -1 }, 'This question does not exist'), h('p', null, h('a', { href: '#/arena/bank' }, 'Open the question bank'))); return { title: 'Question bank' }; }
  const l = shown().filter(x => x.type !== 'lab'), at = l.findIndex(x => x.id === id), next = l[at + 1]; let val, showed = false; const after = h('div');
  const fail = () => { record(A(), id, false); store.save(); };
  const task = renderTask({ parts: [q.part], hints: q.hints }, { drafts: { get: () => undefined, set: (_, v) => { val = v; } }, onAssist: kind => { if (kind === 'answer') { showed = true; if (stat(q) !== 'solved') fail(); clear(after).append(takeaway(q)); } },
    onResult: (ok, _, r) => { if (!isAnswer(q.part, val, r)) return; if (!ok) return fail(); if (!showed) { record(A(), id, true); store.save(); } clear(after).append(showed ? h('p', { cls: 'muted' }, 'You opened the answer, so this question stays on your list. Come back later and solve it alone.') : '', takeaway(q)); } });
  el.append(h('p', { cls: 'crumbs' }, h('a', { href: '#/arena/bank' }, 'Question bank'), ' / ' + TYPES[q.type]), h('h1', { tabindex: -1 }, q.title), meta(q), ...material(q).flat().filter(Boolean), task, after, h('div', { cls: 'navrow' }, h('a', { cls: 'btn', href: '#/arena/bank' }, 'Back to the list'), next ? h('a', { cls: 'btn', href: '#/arena/bank/' + next.id }, 'Next question') : null)); return { title: q.title };
}
export function view(el, [sub, id]) { return sub === 'bank' ? id ? single(el, id) : bank(el) : today(el); }
