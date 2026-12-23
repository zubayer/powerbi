// Practice area cases: reference answers pass, broken starts fail, traps are recognised.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { CLINIC, PQ_CASES, MODEL_CASES, CHARTS, CHART_FIELDS } from '../content/practice.js';
import { gradePart, referenceResponse } from '../src/grade.js'; import { pqPart } from '../src/practice-data.js';
import { MEASURES } from '../content/measures.js'; import { plant } from './plant-node.mjs';
const read = f => fs.readFileSync(new URL('../datasets/' + f, import.meta.url), 'utf8');
for (const c of CLINIC) test('clinic: ' + c.id, () => { const p = c.part; const r = gradePart(p, p.answer); assert.ok(r.ok, r.msg); const s = gradePart(p, p.start); assert.ok(!s.ok, 'broken start passes'); for (const [t] of p.traps || []) { const x = gradePart(p, t); assert.ok(!x.ok && !x.error, t + ': ' + x.msg); } assert.ok(c.symptom && c.why && c.hints.length); });
for (const c of PQ_CASES) test('power query: ' + c.id, async () => { const p = await pqPart(c, async f => read(f)); const r = gradePart(p, c.solution); assert.ok(r.ok, r.msg); assert.ok(!gradePart(p, []).ok); assert.ok(!gradePart(p, c.solution.slice(0, -1)).ok); assert.ok(c.solution.every(s => c.ops.includes(s.op))); const n = +/\*\*(\d+) rows/.exec(c.brief)[1]; assert.equal(p.target.rows.length, n); });
for (const c of MODEL_CASES) test('model: ' + c.id, () => { const r = gradePart(c.part, c.part.answer); assert.ok(r.ok, r.msg); assert.ok(!gradePart(c.part, []).ok); });
test('charts use real fields', () => { const m = plant(); CHART_FIELDS.axes.forEach(a => m.col(a)); CHART_FIELDS.values.forEach(v => assert.ok(MEASURES.some(x => x.name === v), v)); for (const c of CHARTS) { assert.ok(gradePart(c.part, referenceResponse(c.part)).ok); assert.ok(!gradePart(c.part, c.part.start).ok); } });
