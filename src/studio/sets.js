// Field lists of the Studio datasets: the shared plant data, small fixtures with known answers, and seeded practice plants.
import { mini, runs, LINES, SHIFTS, PRODUCTS, REASONS, T } from '../../content/daily/kit.js';
import { MEASURES } from '../../content/measures.js'; import { FIELDS, MEASURE_NAMES, COLUMNS, UNITS } from '../report-fields.js';
const M = Object.fromEntries(MEASURES.map(m => [m.name, m]));
const plantLike = { cats: { ...FIELDS, 'Calendar[Year]': 'Year' }, cols: COLUMNS, fact: 'Production', measures: Object.fromEntries(MEASURE_NAMES.map(n => [n, { fmt: M[n].fmt, unit: UNITS[n], f: M[n].f, note: M[n].note }])) };
const shiftMeasures = { 'Total Units': 'SUM( Production[TotalUnits] )', 'Defective Units': 'SUM( Production[DefectiveUnits] )', 'Defect Rate': 'DIVIDE( [Defective Units], [Total Units] )', 'Average of Rates': 'AVERAGEX( VALUES( Production[Shift] ), [Defect Rate] )' };
const shiftMeta = { cats: { 'Production[Shift]': 'Shift' }, cols: { 'Production[TotalUnits]': 'TotalUnits', 'Production[DefectiveUnits]': 'DefectiveUnits' }, fact: 'Production', measures: { 'Total Units': { fmt: '#,0', unit: 'units', f: shiftMeasures['Total Units'], note: 'All units made.' }, 'Defective Units': { fmt: '#,0', unit: 'units', f: shiftMeasures['Defective Units'], note: 'Units that failed inspection.' }, 'Defect Rate': { fmt: 'general', unit: 'share of units', f: shiftMeasures['Defect Rate'], note: 'Defective units divided by total units.' }, 'Average of Rates': { fmt: 'general', unit: 'share of units', f: shiftMeasures['Average of Rates'], note: 'The average of the rates of the shifts. Every shift counts the same, however few units it made.' } } };
const shiftDef = rows => ({ tables: { Production: { columns: ['Run', 'Shift', 'TotalUnits', 'DefectiveUnits'], rows } }, relationships: [], measures: shiftMeasures });
const shiftSet = (id, name, rows) => ({ id, name, ...shiftMeta, def: () => shiftDef(rows) });
/** Known answers. shift1: A 5 of 100, B 18 of 900, C made nothing. shift2: the ranking changes and there is no zero. */
export const SHIFT_ROWS = { shift1: [['R1', 'A', 60, 3], ['R2', 'A', 40, 2], ['R3', 'B', 500, 10], ['R4', 'B', 400, 8], ['R5', 'C', 0, 0]], shift2: [['R1', 'A', 500, 14], ['R2', 'A', 300, 10], ['R3', 'B', 150, 12], ['R4', 'C', 250, 5]] };
/* ---- seeded practice plants: small, repeatable, with the field names of the course ---- */
const rng = seed => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
const shuffle = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function practiceDef(seed) {
  const r = rng(seed), L = LINES.rows.map(x => x[0]), S = SHIFTS.rows.map(x => x[0]), P = PRODUCTS.rows, R = REASONS.rows.map(x => x[0]), n = seed % 1000 === 999 ? 3 : 1;
  for (let i = 0; i < 8; i++) r(); const lineF = shuffle([0.5, 0.85, 1.25, 1.8], r), shiftF = shuffle([0.7, 1, 1.6], r), reasonW = shuffle([12, 7, 4, 2, 1], r), prodF = shuffle([0.8, 1, 1.25], r), Production = [], Downtime = [], Target = []; let id = 0, ev = 0;
  for (let m = 1; m <= 6; m++) for (const [li, l] of L.entries()) { let good = 0; for (const [si, s] of S.entries()) for (let k = 0; k < n; k++) {
    const p = P[(li + si + k + m) % 3], planned = 420 + 60 * Math.floor(r() * 2), date = `2026-0${m}-${String(3 + si * 4 + k * 8).padStart(2, '0')}`, run = `R${String(++id).padStart(3, '0')}`; let down = 0; const stops = 1 + Math.floor(r() * 3), sum = reasonW.reduce((a, b) => a + b);
    for (let j = 0; j < stops; j++) { let u = r() * sum, w = 0; while (w < 4 && (u -= reasonW[w]) > 0) w++; const min = Math.max(4, Math.round((8 + r() * 14) * lineF[li] * (0.6 + reasonW[w] / 12))); down += min; Downtime.push([`E${String(++ev).padStart(3, '0')}`, run, date, l, s, p[0], R[w], min]); }
    const units = Math.round((planned - down) / p[2] * (0.78 + r() * 0.14) * prodF[(li + m) % 3] / 1.25), bad = Math.max(1, Math.round(units * 0.018 * shiftF[si] * (0.85 + r() * 0.3))); good += units - bad; Production.push([run, date, l, s, p[0], units, units - bad, bad, planned, down]); }
    Target.push([`2026-0${m}-01`, l, Math.round(good * (0.94 + r() * 0.13) / 10) * 10]); }
  // Day 18 tests totals. In every second version the longest stop event is missing, so runs and events do not agree.
  if (Math.floor(seed / 100) === 18 && seed % 2) Downtime.splice(Downtime.reduce((a, e, i, L) => e[7] > L[a][7] ? i : a, 0), 1);
  const Calendar = []; for (let d = new Date(Date.UTC(2026, 0, 1)); d < new Date(Date.UTC(2026, 6, 1)); d = new Date(+d + 864e5)) { const s = d.toISOString().slice(0, 10); Calendar.push([s, 2026, +(s.slice(0, 4) + s.slice(5, 7))]); }
  return mini([runs('RunID,Date,LineID,ShiftID,ProductID,ProducedUnits,GoodUnits,DefectiveUnits,PlannedMinutes,DowntimeMinutes', Production), runs('EventID,RunID,Date,LineID,ShiftID,ProductID,ReasonID,DurationMinutes', Downtime, 'Downtime'), LINES, SHIFTS, PRODUCTS, REASONS, runs('MonthStart,LineID,TargetGoodUnits', Target, 'Target'), T('Calendar', 'Date,Year,YearMonth', Calendar)], MEASURE_NAMES);
}
const FIXED = { plant: { id: 'plant', name: 'Plant data 2024 and 2025 (synthetic)', ...plantLike }, shift1: shiftSet('shift1', 'Shift example (synthetic)', SHIFT_ROWS.shift1), shift2: shiftSet('shift2', 'Second shift example (synthetic)', SHIFT_ROWS.shift2) };
export const isSet = id => Object.hasOwn(FIXED, id) || /^p\d{1,6}$/.test(id);
/** Field list of a dataset. It needs no loading, so saved files can be checked before any data exists. */
export const meta = id => FIXED[id] || (/^p\d{1,6}$/.test(id) ? { id, name: 'Practice plant, first half of 2026 (synthetic)', ...plantLike, def: () => practiceDef(+id.slice(1)) } : null);
