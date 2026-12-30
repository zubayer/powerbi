// Module 13: the DAX engine, the generated data and the texts agree with scripts/verify_stats.py, which reads only the raw CSV files.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { plant, visual } from './plant-node.mjs'; import { splitDefinition } from '../src/engine/dax.js'; import m13 from '../content/modules/m13.js'; import { fileText } from '../scripts/build_stats.mjs';
const py = JSON.parse(execFileSync(process.platform === 'win32' ? 'py' : 'python3', [fileURLToPath(new URL('../scripts/verify_stats.py', import.meta.url))], { encoding: 'utf8' }));
const P = plant(), near = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-5, `${m}: ${a} and ${b}`), defs = i => m13.lessons[i].desktop.code.map(c => splitDefinition(c));
for (const i of [0, 1, 2]) for (const d of defs(i)) P.define(d.name, d.expr);
test('module 13: data file is up to date with the datasets', () => assert.equal(fs.readFileSync(new URL('../content/stats/data.js', import.meta.url), 'utf8'), fileText()));
test('module 13: measures of lesson 1 and 2 equal the Python check for every reason', () => {
  const v = visual(P, { by: ['Reason[Reason]'], measures: [...defs(0), ...defs(1)].map(d => d.name), total: true }); assert.equal(v.rows.length, 8);
  for (const [k, x] of [...v.rows.map(r => [r.keys[0], r.values]), ['All', v.total]]) { const e = py.stops[k]; [e.average, e.median, e.spread, e.p90, e.fence, e.above].forEach((w, j) => near(x[j] ?? 0, w, `${k} ${j}`)); }
  assert.deepEqual(py.aboveCommonFence, { 'Mechanical failure': 687 }); assert.equal(py.stops['Mechanical failure'].above, 4); assert.equal(py.longestStop, 108);
});
test('module 13: control limits equal the Python check for every month', () => {
  for (const [name, e] of [['Seal Plate', py.sealByMonth], ['Bearing Cap', py.capByMonth]]) { const v = visual(P, { by: ['Calendar[YearMonth]'], measures: ['Defect Rate', ...defs(2).map(d => d.name)], filters: { 'Calendar[Year]': [2025], 'Line[LineName]': ['Line 2 Machining'], 'Product[ProductName]': [name] } }); assert.equal(v.rows.length, 12);
    v.rows.forEach(r => { const w = e.points[String(r.keys[0]).replace(/(\d{4})(\d\d)/, '$1-$2')], x = r.values; [w[0], e.centre, w[1], w[2]].forEach((y, j) => near(x[j], y, `${name} ${r.keys[0]} ${j}`)); }); }
  assert.deepEqual(py.sealByMonth.outside, ['2025-07', '2025-08', '2025-09', '2025-10', '2025-11', '2025-12']); assert.deepEqual(py.capByMonth.outside, []);
});
test('module 13: in every task exactly day D10 is outside, and D11 has the highest rate', () => {
  for (const it of [m13.lessons[2], m13.checkpoint]) for (const n of [0, 1, 2]) { const t = it.own(n), p = t.parts.find(x => x.type === 'rows'), r = p.table.rows; assert.deepEqual(p.answer, [9]); const q = r.map(x => x[3] / x[2]); assert.equal(q.indexOf(Math.max(...q)), 10); }
});
