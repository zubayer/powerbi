// Constructors for the 20 daily sessions: small models with the real field names, and simplified screens for the step player.
import { T, learn } from '../kit.js'; import { RELS, MEASURES } from '../measures.js'; import { Model, evaluate, visual, makeContext, formatValue } from '../../src/engine/dax.js';
export * from '../kit.js';
export const REVIEWED = '24 December 2026';
export const LINES = T('Line', 'LineID,LineName', [['L1', 'Line 1 Moulding'], ['L2', 'Line 2 Machining'], ['L3', 'Line 3 Assembly'], ['L4', 'Line 4 Packaging']]);
export const SHIFTS = T('Shift', 'ShiftID,ShiftName', [['A', 'Day'], ['B', 'Evening'], ['C', 'Night']]);
export const PRODUCTS = T('Product', 'ProductID,ProductName,IdealCycleMin', [['P1', 'Pump Housing', 0.5], ['P2', 'Valve Body', 0.6], ['P3', 'Bearing Cap', 0.3], ['P4', 'Drive Shaft', 0.8], ['P5', 'Seal Plate', 0.4], ['P6', 'Motor Mount', 0.5]]);
export const REASONS = T('Reason', 'ReasonID,Reason', [['R1', 'Changeover'], ['R2', 'Mechanical failure'], ['R3', 'Material shortage'], ['R4', 'Sensor fault'], ['R6', 'Minor jam']]);
const BY = Object.fromEntries(MEASURES.map(m => [m.name, m])), tableOf = c => c.split('[')[0], colOf = c => c.match(/\[(.+)\]/)[1];
/** The text of a course measure. Daily sessions never retype a formula that the plant model already has. */
export const F = n => { if (!BY[n]) throw new Error('No measure ' + n); return BY[n].f; }, FMT = n => BY[n]?.fmt || '#,0';
function withDeps(names) { const out = {}, add = n => { if (out[n] || !BY[n]) return; out[n] = BY[n].f; for (const [, d] of BY[n].f.matchAll(/(?<![\w'])\[([^\]]+)\]/g)) add(d); }; names.forEach(add); return out; }
/** A small model from a few tables. Relationships and measures come from the plant model, so names always match. */
export function mini(tables, measures = [], extra = {}) {
  const t = Object.fromEntries(tables.map(x => [x.name, { columns: x.columns, rows: x.rows }])), has = c => t[tableOf(c)]?.columns.includes(colOf(c));
  return { tables: t, relationships: RELS.filter(r => has(r.from) && has(r.to)), measures: { ...withDeps(measures), ...extra }, ...(t.Calendar ? { dateTable: 'Calendar[Date]' } : {}) };
}
const cache = new WeakMap(), M = def => { if (!cache.has(def)) cache.set(def, new Model(def)); return cache.get(def); };
export const V = (def, expr, filters = {}) => evaluate(M(def), def.measures[expr] ? `[${expr}]` : expr, makeContext(M(def), filters));
export const by = (def, field, measures, filters = {}) => visual(M(def), { by: [field], measures: [].concat(measures), filters, total: true });
export const show = (v, f) => v === null ? 'blank' : formatValue(v, f);
/** Production rows with only the columns that a session needs. */
export const runs = (cols, rows, name = 'Production') => T(name, cols, rows);
export const src = (t, path) => learn(t, path);
/* screens of the step player */
export const ribbon = (tab, ...items) => ({ k: 'ribbon', tab, items });
export const panel = (title, items, on = []) => ({ k: 'panel', title, items, on: [].concat(on) });
export const dialog = (title, rows, ...buttons) => ({ k: 'dialog', title, rows, buttons });
export const grid = (t, o = {}) => ({ k: 'grid', t, ...o });
export const kpis = (...items) => ({ k: 'kpis', items });
export const chart = (kind, o) => ({ k: 'chart', kind, o });
export const links = (...pairs) => ({ k: 'links', pairs });
export const msg = (t, tone = 'info') => ({ k: 'msg', t, tone });
export const fx = (t, label) => ({ k: 'fx', t, label });
/** One action: what to press (hot), the screen after it, and why it matters. */
export const step = (act, hot, after, why) => ({ act, hot, after, why });
/** Wrong-answer evidence: the exact rows, column or cell that explain the error. */
export const look = (table, say, o = {}) => ({ table, say, ...o });
