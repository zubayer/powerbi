// Course index. Order here is the order of the learning path.
import m01 from './modules/m01.js';
import m02 from './modules/m02.js';
import m03 from './modules/m03.js';
import m04 from './modules/m04.js';
import m05 from './modules/m05.js';
import m06 from './modules/m06.js';
import m07 from './modules/m07.js';
import m08 from './modules/m08.js';
import m09 from './modules/m09.js';
import m10 from './modules/m10.js';
import m11 from './modules/m11.js';
import m12 from './modules/m12.js';
import m13 from './modules/m13.js';
export const MODULES = [m01, m02, m03, m04, m05, m06, m07, m08, m09, m10, m11, m12, m13];
MODULES.forEach(m => { m.lessons.forEach(l => l.module = m); m.checkpoint.module = m; });
export const LESSONS = MODULES.flatMap(m => m.lessons);
export const CHECKPOINTS = MODULES.map(m => m.checkpoint);
export const byId = id => LESSONS.find(l => l.id === id) || CHECKPOINTS.find(c => c.id === id);
export const SEQUENCE = MODULES.flatMap(m => [...m.lessons.map(l => ({ kind: 'lessons', id: l.id, title: l.title, minutes: l.minutes, module: m.id, href: '#/lesson/' + l.id })), { kind: 'checkpoints', id: m.checkpoint.id, title: 'Checkpoint: ' + m.checkpoint.title, minutes: m.checkpoint.minutes, module: m.id, href: '#/checkpoint/' + m.checkpoint.id }]);
/** Resume point: the last opened item if unfinished, otherwise the first item not passed yet. */
export function nextItem(store) { const last = store.state.last && SEQUENCE.find(s => s.href === store.state.last); if (last && !store.peek(last.kind, last.id).passed) return last; const from = last ? SEQUENCE.indexOf(last) + 1 : 0; return [...SEQUENCE.slice(from), ...SEQUENCE.slice(0, from)].find(s => !store.peek(s.kind, s.id).passed) || null; }
