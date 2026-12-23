import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { makeTable, runSteps, toM, profile, compareTables, OPS, mergeTables, isErr } from '../src/engine/pq.js'; import { parseCSV } from '../src/engine/csv.js';
const load = f => { const [h, ...r] = parseCSV(fs.readFileSync(new URL('../datasets/' + f, import.meta.url), 'utf8')); return makeTable(h, r); };
const S = (op, params = {}) => ({ op, params }), last = x => x.at(-1).table;
test('dirty file reaches the documented clean result', () => {
  const src = load('dirty/production_dirty.csv'); assert.equal(src.rows.length, 44);
  const st = runSteps(src, [S('removeBlank'), S('distinct', { columns: ['RunID'] }), S('trim', { column: 'Line' }), S('upper', { column: 'Line' }), S('type', { column: 'Units', type: 'whole' }), S('type', { column: 'Defects', type: 'whole' }), S('type', { column: 'Date', type: 'date' }), S('removeErrors', { column: 'Units' })]);
  assert.deepEqual(st.map(s => s.table.rows.length), [44, 42, 40, 40, 40, 40, 40, 40, 38]);
  const want = load('dirty/production_clean_expected.csv'); assert.deepEqual(compareTables(last(st), want, { types: false }), []);
  assert.equal(profile(last(st)).find(p => p.name === 'Defects').empties, 3);
});
test('append aligns by name and exposes schema drift', () => {
  const q = { Feb: load('dirty/extract_2025_02.csv'), Mar: load('dirty/extract_2025_03.csv') }; const t = last(runSteps(load('dirty/extract_2025_01.csv'), [S('append', { query: 'Feb' }), S('append', { query: 'Mar' })], { queries: q }));
  assert.equal(t.rows.length, 8); assert.deepEqual(t.columns.map(c => c.name), ['RunID', 'Date', 'Line', 'Units', 'Defects', 'LineID', 'Operator']); assert.equal(profile(t).find(p => p.name === 'Line').empties, 2);
});
test('unpivot drops nulls and pivot reverses it', () => { const w = load('dirty/monthly_wide.csv'), u = last(runSteps(w, [S('unpivot', { columns: ['Line'] })])); assert.equal(u.rows.length, 11); const p = last(runSteps(u, [S('type', { column: 'Value', type: 'whole' }), S('pivot', { column: 'Attribute', valueColumn: 'Value', agg: 'sum' })])); assert.deepEqual(compareTables(p, w, { types: false }), []); });
test('join row counts', () => { const L = makeTable(['K', 'V'], [['a', 1], ['b', 2], ['x', 3]]), R = makeTable(['K', 'N'], [['a', 'A'], ['b', 'B'], ['b', 'B2'], ['z', 'Z']]); const n = k => mergeTables(L, R, 'K', 'K', k).rows.length; assert.deepEqual(['leftouter', 'rightouter', 'fullouter', 'inner', 'leftanti', 'rightanti'].map(n), [4, 4, 5, 3, 1, 1]); });
test('errors stay in the cell, steps report missing columns', () => { const t = last(runSteps(makeTable(['U'], [['12'], ['n/a'], ['1,250'], ['']]), [S('type', { column: 'U', type: 'whole' })])); assert.equal(t.rows[0][0], 12); assert.ok(isErr(t.rows[1][0])); assert.equal(t.rows[2][0], 1250); assert.equal(t.rows[3][0], null); assert.match(runSteps(t, [S('trim', { column: 'Nope' })]).at(-1).error, /wasn't found/); });
test('M generation', () => { const m = toM([S('type', { column: 'Units', type: 'whole' }), S('type', { column: 'Run ID', type: 'text' }), S('filter', { column: 'Line ID', operator: 'equals', value: 'L1' })]); assert.match(m, /#"Changed Type" = Table\.TransformColumnTypes\(Source, \{\{"Units", Int64\.Type\}\}\)/); assert.match(m, /#"Changed Type1"/); assert.match(m, /each \[#"Line ID"\] = "L1"/); assert.match(m, /in\n {4}#"Filtered Rows"$/); });
test('group by', () => { const t = last(runSteps(makeTable([{ name: 'K', type: 'text' }, { name: 'V', type: 'whole' }], [['a', 1], ['a', 4], ['b', null]]), [S('group', { columns: ['K'], agg: 'sum', valueColumn: 'V', newName: 'T' })])); assert.deepEqual(t.rows, [['a', 5], ['b', null]]); });
