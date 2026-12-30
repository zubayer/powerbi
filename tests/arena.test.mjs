// Practice Arena: every answer is worked out again from the data, and the daily set follows its rules.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { QUESTIONS, LABS, BANK, TYPES, LEVELS, TOPICS, question } from '../content/arena/index.js'; import { MODEL } from '../content/arena/model.js'; import { byId } from '../content/index.js';
import { gradePart, referenceResponse } from '../src/grade.js'; import { Model, visual, splitDefinition } from '../src/engine/dax.js'; import { plant } from './plant-node.mjs';
import { emptyArena, cleanArena, pickFive, openDay, isDone, daysPracticed, record, statusOf, isAnswer, dayKey, KEEP_DAYS } from '../src/arena.js'; import { validateImport, emptyState, Store } from '../src/store.js'; import { fileText } from '../scripts/build_arena.mjs';
const KINDS = Object.keys(TYPES), M = new Model(MODEL), near = (a, b, m) => assert.ok(a == null || b == null ? a == b : Math.abs(a - b) < 1e-5, `${m}: ${a} and ${b}`);
test('arena: 13 questions of each type, easy to hard, with complete texts', () => {
  assert.equal(QUESTIONS.length, 65); assert.equal(new Set(BANK.map(q => q.id)).size, BANK.length); assert.equal(LABS.length, 25); for (const k of KINDS) { const l = QUESTIONS.filter(q => q.type === k); assert.equal(l.length, 13, k); assert.deepEqual(l.map(q => q.level), l.map(q => q.level).sort(), k); for (const v of [1, 2, 3]) assert.ok(l.some(q => q.level === v)); }
  for (const q of BANK) { assert.ok(TOPICS.includes(q.topic) && LEVELS[q.level] && q.title, q.id); if (q.type === 'lab') continue; assert.match(q.id, /^[a-z-]+$/); assert.ok(byId(q.lesson), q.id); assert.ok(q.rule.length > 30 && q.hints.length, q.id); }
});
for (const q of QUESTIONS) test('arena: ' + q.id, () => {
  const p = q.part, r = gradePart(p, referenceResponse(p)); assert.ok(r.ok, r.msg);
  if (p.type === 'choice') { assert.equal(p.options.filter(o => o.ok).length, 1); for (const o of p.options) assert.ok(o.why.length > 15, o.t); }
  if (q.type === 'chart') assert.ok(q.proof(), 'the claim does not follow from the data');
  if (q.type === 'number') { near(+q.calc(q.tables).toFixed(4), p.answer, 'calculated'); assert.ok(p.traps.length >= 2); for (const [t, m] of p.traps) assert.equal(gradePart(p, String(t)).msg, m); }
  if (q.type === 'dax') { near(visual(M, { by: p.by, measures: [splitDefinition(p.answer).expr], total: true }).total[0], q.total, 'total'); assert.ok(gradePart(p, p.start).error, 'the gap must not run'); for (const [t, m] of p.traps || []) assert.equal(gradePart(p, t).msg, m); }
  if (q.type === 'order') { assert.ok(p.items.length >= 4 && new Set(p.items).size === p.items.length); assert.ok(!gradePart(p, [...p.items].reverse()).ok); }
  if (q.type === 'mistake') { assert.ok(q.shows || q.proof || q.unrelated, 'no evidence'); if (q.proof) assert.ok(q.proof(q.tables)); const s = q.shows; if (s) { const run = f => visual(M, { by: [s.by || 'Line[LineName]'], measures: [f], filters: s.filters || {}, total: true }), b = run(s.bad), g = run(s.good); near(b.total[0], s.badTotal, 'wrong formula'); near(g.total[0], s.goodTotal, 'right formula'); if (s.rowsEqual) b.rows.forEach((x, i) => near(x.values[0], g.rows[i].values[0], 'row')); for (const [k, v] of [['badRows', b], ['goodRows', g]]) s[k]?.forEach((x, i) => near(v.rows[i].values[0], x, k)); } }
});
test('arena: chart data is up to date with the datasets', () => assert.equal(fs.readFileSync(new URL('../content/arena/data.js', import.meta.url), 'utf8'), fileText()));
test('arena: product counts in a question are the counts of the plant, and an unrelated table shows one total', () => {
  const v = visual(plant(), { by: ['Product[ProductName]'], measures: ['Total Units', 'Defective Units'], filters: { 'Calendar[Year]': [2025] } }); for (const [n, u, d] of question('err-count').tables[0].rows) assert.deepEqual(v.rows.find(x => x.keys[0] === n).values, [u, d]);
  const loose = new Model({ ...MODEL, relationships: MODEL.relationships.filter(r => !r.to.startsWith('Line[')) }), x = visual(loose, { by: ['Line[LineName]'], measures: ['Total Units'] }); assert.deepEqual(x.rows.map(r => [r.keys[0], r.values[0]]), question('err-relation').tables[0].rows);
});
test('arena: 13 days bring 65 different questions, then missed ones come first', () => {
  const a = emptyArena(), seen = new Set(); let t = 1e12;
  for (let i = 1; i <= 13; i++) { const d = openDay(a, `2027-01-${String(i).padStart(2, '0')}`, QUESTIONS, KINDS); assert.deepEqual(d.ids.map(id => question(id).type), KINDS); d.ids.forEach((id, k) => { assert.ok(!seen.has(id)); seen.add(id); const ok = !(i === 7 && k === 1); d.r[k] = ok; record(a, id, ok, t++); }); }
  assert.equal(seen.size, 65); const missed = a.days['2027-01-07'].ids[1], five = pickFive(a, QUESTIONS, KINDS); assert.equal(five[1], missed); assert.equal(five[0], a.days['2027-01-01'].ids[0], 'otherwise the oldest');
});
test('arena: a set stays the same, a gap keeps the count, an unfinished day does not count', () => {
  const a = emptyArena(), d = openDay(a, '2027-01-01', QUESTIONS, KINDS), ids = [...d.ids]; record(a, ids[0], true); assert.deepEqual(openDay(a, '2027-01-01', QUESTIONS, KINDS).ids, ids); assert.equal(daysPracticed(a), 0); d.r = [true, false, true, true, true]; assert.ok(isDone(d)); openDay(a, '2027-01-20', QUESTIONS, KINDS); assert.equal(daysPracticed(a), 1);
  const b = emptyArena(); b.days['2027-02-01'] = { ids: ['gone-one', ...ids.slice(1)], r: [null, true, null, null, null] }; const e = openDay(b, '2027-02-01', QUESTIONS, KINDS); assert.ok(question(e.ids[0])); assert.deepEqual(e.r, [null, true, null, null, null]);
  const c = emptyArena(); for (let i = 0; i < KEEP_DAYS + 20; i++) openDay(c, dayKey(Date.UTC(2027, 0, 1 + i, 12)), QUESTIONS, KINDS); assert.equal(Object.keys(c.days).length, KEEP_DAYS);
});
test('arena: an empty or unreadable input is not an answer', () => {
  const g = (id, v) => isAnswer(question(id).part, v, gradePart(question(id).part, v)); assert.ok(!g('num-rate', undefined)); assert.ok(!g('num-rate', '')); assert.ok(!g('num-rate', 'abc')); assert.ok(g('num-rate', '7')); assert.ok(!g('read-drop', undefined)); assert.ok(g('read-drop', 0)); assert.ok(!g('dax-sum', undefined)); assert.ok(!g('dax-sum', 'X = SUM(')); assert.ok(g('dax-sum', 'X = COUNT( Production[Units] )')); assert.ok(!g('ord-first', undefined));
});
test('arena: old backups open, results survive export and import, damaged data is dropped', () => {
  const old = emptyState(); delete old.arena; const r = validateImport(JSON.parse(JSON.stringify(old))); assert.ok(r.ok); assert.deepEqual(r.notes, []); assert.deepEqual(r.state.arena, emptyArena());
  const s = new Store({ getItem: () => null, setItem() {} }); const d = openDay(s.state.arena, '2027-01-01', QUESTIONS, KINDS); d.r[0] = true; record(s.state.arena, d.ids[0], true); const back = validateImport(JSON.parse(s.export())); assert.deepEqual(back.state.arena, s.state.arena); assert.equal(statusOf(back.state.arena, question(d.ids[0])), 'solved');
  assert.ok(validateImport({ ...old, arena: { v: 9 } }).notes.length); const h = cleanArena(JSON.parse('{"v":1,"q":{"__proto__":{"s":"ok","t":1},"read-drop":{"s":"<b>","t":1},"num-rate":{"s":"no","t":5,"n":-2}},"days":{"2027-13-01":{"ids":[],"r":[]},"2027-01-02":{"ids":["a"],"r":[1]},"2027-01-03":{"ids":["read-drop","num-rate","dax-sum","ord-first","err-name"],"r":[true,"x",null]}}}'));
  assert.deepEqual(h.q, { 'num-rate': { s: 'no', t: 5, n: 1 } }); assert.deepEqual(Object.keys(h.days), ['2027-01-03']); assert.deepEqual(h.days['2027-01-03'].r, [true, null, null, null, null]);
});
