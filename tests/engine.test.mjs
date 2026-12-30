import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { Model, evaluate, evaluateColumn, visual, makeContext, same, parse, splitDefinition } from '../src/engine/dax.js';
import { csvToTable } from '../src/engine/csv.js';
const near = (a, b, m) => assert.ok(same(a, b, 1e-9), `${m || ''} got ${a}, want ${b}`);
const T = (columns, rows) => ({ columns, rows });
const shifts = new Model({ tables: { Production: T(['Shift', 'Units', 'Defects'], [['A', 100, 5], ['B', 900, 18]]) }, measures: { 'Total Units': 'SUM(Production[Units])', 'Defective Units': 'SUM(Production[Defects])', 'Defect Rate': 'DIVIDE([Defective Units],[Total Units])' } });
test('first lesson fixture', () => {
  const v = visual(shifts, { by: ['Production[Shift]'], measures: ['Defect Rate'], total: true });
  assert.deepEqual(v.rows.map(r => r.values[0]), [0.05, 0.02]); near(v.total[0], 0.023);
  near(evaluate(shifts, 'AVERAGEX(Production, DIVIDE(Production[Defects], Production[Units]))'), 0.035);
});
test('zero production is blank, not zero', () => {
  const m = new Model({ tables: { P: T(['S', 'U', 'D'], [['C', 0, 0]]) } });
  assert.equal(evaluate(m, 'DIVIDE(SUM(P[D]),SUM(P[U]))'), null); assert.ok(Number.isNaN(evaluate(m, 'SUM(P[D])/SUM(P[U])'))); assert.equal(evaluate(m, 'SUM(P[D])'), 0);
});
test('operators and precedence', () => {
  const e = x => evaluate(shifts, x);
  assert.equal(e('2+3*4'), 14); assert.equal(e('10-4-3'), 3); assert.equal(e('2^3^2'), 64); assert.equal(e('-2^2'), -4); assert.equal(e('20/2/5'), 2);
  assert.equal(e('1+1=2 && 3>2'), true); assert.equal(e('BLANK()+5'), 5); assert.equal(e('BLANK()*5'), null); assert.equal(e('BLANK()=0'), true); assert.equal(e('BLANK()==0'), false); assert.equal(e('"a" & "b"'), 'ab'); assert.equal(e('3 IN {1,2,3}'), true); assert.equal(e('IF(FALSE(),1)'), null);
  assert.equal(e('VAR x = 2 VAR y = x*3 RETURN x+y'), 8);
});
test('definition names', () => { assert.deepEqual(splitDefinition('Defect Rate = DIVIDE(1,2)').name, 'Defect Rate'); assert.equal(splitDefinition('SUM(P[a]) = 3').name, null); assert.equal(splitDefinition('VAR a = 1 RETURN a').name, null); });
test('helpful errors', () => {
  const er = (x, re) => assert.throws(() => evaluate(shifts, x), re);
  er('Production[Units]', /single value for column 'Units'/); er('SUM(Production[Unit])', /cannot be found/); er('SUM([Units])', /Table\[Column\]/); er('SUMX(Production)', /needs a table and an expression/);
  er('SUM(Production[Units]', /Expected "\)"/); er('SUM(Production[Units]))', /after the end/); er('FOO(1)', /not available/); er('DIVIDE(1;2)', /semicolon/); er('CALCULATE(SUM(Production[Units]), [Defect Rate] > 0.01)', /cannot use a measure/); er('VAR x = 1', /RETURN/);
});
const star = () => new Model({
  tables: { Sales: T(['Date', 'Line', 'Units', 'Ship'], [['2024-01-05', 'L1', 10, '2024-02-01'], ['2024-02-05', 'L1', 20, '2024-02-09'], ['2025-01-05', 'L2', 40, '2025-01-09'], ['2025-02-05', 'L9', 80, '2025-03-01'], ['2025-02-05', 'L2', 160, '2025-02-06']]), Line: T(['Line', 'Name', 'Rate'], [['L1', 'One', 2], ['L2', 'Two', 3], ['L3', 'Three', 5]]), Cal: csvToTable(fs.readFileSync(new URL('../datasets/core/calendar.csv', import.meta.url), 'utf8')) },
  relationships: [{ from: 'Sales[Line]', to: 'Line[Line]' }, { from: 'Sales[Date]', to: 'Cal[Date]' }, { from: 'Sales[Ship]', to: 'Cal[Date]', active: false }], dateTable: 'Cal[Date]', measures: { U: 'SUM(Sales[Units])' }
});
test('relationships, blank row and RELATED', () => {
  const m = star(), v = visual(m, { by: ['Line[Name]'], measures: ['U'], total: true });
  assert.deepEqual(v.rows.map(r => [r.keys[0], r.values[0]]), [['One', 30], ['Two', 200], [null, 80]]); assert.equal(v.total[0], 310);
  assert.equal(evaluate(m, 'COUNTROWS(Line)'), 3); assert.equal(evaluate(m, 'COUNTROWS(VALUES(Line[Line]))'), 4);
  assert.equal(evaluate(m, 'SUMX(Sales, Sales[Units]*RELATED(Line[Rate]))'), 60 + 600);
});
test('CALCULATE replaces, KEEPFILTERS intersects, ALL removes', () => {
  const m = star(), cx = makeContext(m, { 'Line[Line]': ['L1'] });
  assert.equal(evaluate(m, 'CALCULATE([U], Line[Line]="L2")', cx), 200); assert.equal(evaluate(m, 'CALCULATE([U], KEEPFILTERS(Line[Line]="L2"))', cx), null);
  assert.equal(evaluate(m, 'CALCULATE([U], ALL(Line))', cx), 310); assert.equal(evaluate(m, 'CALCULATE([U], REMOVEFILTERS(Line[Name]))', cx), 30); assert.equal(evaluate(m, 'CALCULATE([U], ALL(Sales))', cx), 310);
  assert.equal(evaluate(m, 'CALCULATE([U], FILTER(Sales, Sales[Units]>15))', cx), 20);
});
test('ALLSELECTED keeps the slicer', () => { const m = star(), v = visual(m, { by: ['Line[Line]'], measures: ['DIVIDE([U], CALCULATE([U], ALLSELECTED(Line[Line])))'], filters: { 'Line[Line]': ['L1', 'L2'] } }); near(v.rows[0].values[0], 30 / 230); });
test('time intelligence', () => {
  const m = star(), f = (y, mo) => makeContext(m, { 'Cal[Year]': [y], 'Cal[Month]': [mo] });
  assert.equal(evaluate(m, 'CALCULATE([U], SAMEPERIODLASTYEAR(Cal[Date]))', f(2025, 'Feb')), 20); assert.equal(evaluate(m, 'CALCULATE([U], DATEADD(Cal[Date],-1,MONTH))', f(2025, 'Feb')), 40);
  assert.equal(evaluate(m, 'TOTALYTD([U], Cal[Date])', f(2025, 'Feb')), 280); assert.equal(evaluate(m, 'CALCULATE([U], DATESINPERIOD(Cal[Date], MAX(Cal[Date]), -2, MONTH))', f(2025, 'Feb')), 280);
  assert.equal(evaluate(m, 'CALCULATE([U], USERELATIONSHIP(Sales[Ship],Cal[Date]))', f(2024, 'Feb')), 30); assert.equal(evaluate(m, '[U]', f(2024, 'Feb')), 20);
  // Feb 2024 has 29 days: moving March back to February and Feb 2025 back to Feb 2024 must cover whole months
  assert.equal(evaluate(m, 'CALCULATE(COUNTROWS(Cal), DATEADD(Cal[Date],-1,YEAR))', f(2025, 'Feb')), 29);
});
test('context transition and duplicate rows', () => {
  const m = new Model({ tables: { P: T(['L', 'U'], [['a', 5], ['a', 5], ['b', 7]]) }, measures: { U: 'SUM(P[U])' } });
  assert.equal(evaluate(m, 'SUMX(P, P[U])'), 17); assert.equal(evaluate(m, 'SUMX(P, [U])'), 27, 'identical rows are both counted by each transition'); assert.equal(evaluate(m, 'SUMX(P, SUM(P[U]))'), 51); assert.equal(evaluate(m, 'SUMX(VALUES(P[L]), [U])'), 17);
  assert.deepEqual(evaluateColumn(m, 'P', 'CALCULATE(SUM(P[U]))'), [10, 10, 7]);
});
test('rank, topn, selectedvalue', () => { const m = star(); const v = visual(m, { by: ['Line[Line]'], measures: ['RANKX(ALL(Line[Line]),[U])', 'SELECTEDVALUE(Line[Line],"many")'] }); assert.deepEqual(v.rows.map(r => r.values[0]), [3, 1, 4, 2]); assert.equal(evaluate(m, 'CALCULATE([U], TOPN(1, ALL(Line[Line]), [U]))'), 200); assert.equal(evaluate(m, 'SELECTEDVALUE(Line[Line],"many")'), 'many'); });
test('many-to-many and bidirectional filters', () => {
  const m = new Model({ tables: { F: T(['K', 'V'], [['a', 1], ['a', 2], ['b', 4]]), D: T(['K', 'G'], [['a', 'x'], ['b', 'y'], ['c', 'z']]) }, relationships: [{ from: 'F[K]', to: 'D[K]', both: true }] });
  assert.equal(evaluate(m, 'COUNTROWS(D)', makeContext(m, { 'F[V]': [4] })), 1);
});
test('parser never touches JavaScript', () => { assert.throws(() => evaluate(shifts, 'process.exit(1)')); assert.throws(() => evaluate(shifts, 'constructor')); assert.throws(() => evaluate(shifts, 'toString()')); assert.throws(() => evaluate(shifts, '__proto__')); });
test('statistics: median, percentile and standard deviation', () => {
  const m = new Model({ tables: { S: T(['G', 'V'], [['a', 2], ['a', 4], ['a', 4], ['a', 4], ['a', 5], ['a', 5], ['a', 7], ['a', 9], ['b', 10], ['b', null], ['b', 20], ['c', 3], ['d', null]]) } }), e = (x, g) => evaluate(m, x, makeContext(m, { 'S[G]': [g] }));
  near(e('MEDIAN(S[V])', 'a'), 4.5); near(e('MEDIAN(S[V])', 'b'), 15, 'blank left out'); near(e('MEDIAN(S[V])', 'c'), 3); assert.equal(e('MEDIAN(S[V])', 'd'), null);
  near(e('STDEV.P(S[V])', 'a'), 2); near(e('STDEV.S(S[V])', 'a'), Math.sqrt(32 / 7)); near(e('STDEV.P(S[V])', 'b'), 5); near(e('STDEVX.P(S, S[V] * 2)', 'a'), 4); near(e('STDEVX.S(S, S[V])', 'a'), Math.sqrt(32 / 7));
  near(e('PERCENTILE.INC(S[V], 0)', 'a'), 2); near(e('PERCENTILE.INC(S[V], 1)', 'a'), 9); near(e('PERCENTILE.INC(S[V], 0.9)', 'a'), 7.6); near(e('PERCENTILE.INC(S[V], 0.25)', 'b'), 12.5); assert.equal(e('PERCENTILE.INC(S[V], 0.5)', 'd'), null);
  assert.throws(() => e('STDEV.P(S[V])', 'c'), /at least two values/); assert.throws(() => e('PERCENTILE.INC(S[V], 90)', 'a'), /between 0 and 1/); assert.throws(() => e('MEDIAN(S[V], 1)', 'a'), /Too many arguments/); assert.throws(() => e('PERCENTILE.INC(S[V])', 'a'), /a column and a share/);
  assert.deepEqual(visual(m, { by: ['S[G]'], measures: ['median(S[V])'] }).rows.map(r => r.values[0]), [4.5, 15, 3]);
});
