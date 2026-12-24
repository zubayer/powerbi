// What a visual shows: the filters that reach it, the grouped values, the highlighted part and the text of a number. No DOM here.
import { makeContext, evaluate, visual, visibleRows, formatValue } from '../engine/dax.js'; import { grainProblem, ym } from '../report-model.js';
import { exprOf, label, fmtOf, fmtString, isReady, ixOf, canHighlight, splitAgg } from './model.js';
const TIME = new Set(['Calendar[YearMonth]', 'Calendar[Year]']), some = o => Object.keys(o).length > 0;
export const keyText = (c, k) => k === null || k === '' ? '(Blank)' : c === 'Calendar[YearMonth]' ? ym(k) : String(k);
export const filterText = (X, f) => Object.entries(f).map(([c, a]) => `${label(X, c)} is ${a.map(k => keyText(c, k)).join(' or ')}`).join(', ');
/** Session state of a report: what is selected and where a drillthrough came from. It is not part of the saved report. */
export const session = () => ({ picks: {}, drill: {} });
/** All filters that reach a visual, from the widest to the narrowest. A highlight does not filter, so it is returned separately. */
export function layers(X, doc, p, v, S = session()) {
  const L = [], add = (src, f) => { if (some(f)) L.push({ src, f }); }; let hl = null;
  add('Filters on all pages', doc.filters); add('Filters on this page', p.filters); for (const d of S.drill[p.id]?.filters || []) add(d.src, d.f);
  for (const s of p.visuals) if (s.type === 'slicer' && s !== v && s.id !== v?.id && s.sel != null && s.roles.cat[0] && (s.ix[v?.id] || 'filter') !== 'none') add(`Slicer ${label(X, s.roles.cat[0])}`, { [s.roles.cat[0]]: [s.sel] });
  if (v) add('Filters on this visual', v.filters); const k = S.picks[p.id];
  if (k && v && k.vid !== v.id && v.type !== 'slicer') { const src = p.visuals.find(x => x.id === k.vid); if (src) { const ix = ixOf(src, v); if (ix === 'filter' || (ix === 'highlight' && !canHighlight(v))) add('Selected mark', k.f); else if (ix === 'highlight') hl = k.f; } }
  return { list: L, hl };
}
export const contextOf = (m, list) => list.reduce((c, l) => makeContext(m, l.f, c), makeContext(m, {}));
const cmp = (a, b) => a === b ? 0 : a === null ? -1 : b === null ? 1 : typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b), 'en', { numeric: true });
export const sortOf = v => v.sort || (v.type === 'pareto' ? { by: 'val', dir: 'desc' } : ['column', 'bar'].includes(v.type) && !TIME.has(v.roles.cat[0]) ? { by: 'val', dir: 'desc' } : { by: 'cat', dir: 'asc' });
/** Calculates a visual. {kind:'empty'|'error'|'ok', rows:[{key, label, vals, parts, tips}], total, names} */
export function resolve(X, doc, p, v, S) {
  const { list, hl } = layers(X, doc, p, v, S), base = { list, hl }; const cat = v.roles.cat[0], V = v.roles.val, leg = v.roles.legend[0];
  if (v.type === 'slicer') { if (!cat) return { ...base, kind: 'empty', say: 'Add a field to this slicer.' }; const [t, c] = /^(\w+)\[(.+)\]$/.exec(cat).slice(1), T = X.m.tables[t]; const ctx = contextOf(X.m, list.filter(l => !l.src.startsWith('Slicer'))); return { ...base, kind: 'ok', items: [...new Set(visibleRows(X.m, t, ctx).map(i => T.rows[i][c]))].filter(k => k !== null && k !== '').sort(cmp).map(k => ({ key: k, label: keyText(cat, k) })) }; }
  if (!isReady(v)) return { ...base, kind: 'empty', say: v.type === 'card' ? 'Add a measure to Values.' : v.type === 'table' ? 'Add fields to Columns.' : cat ? 'Add a measure to see the values.' : 'Add data fields to this visual.' };
  if (X.fact === 'Production' && X.cats['Reason[Reason]']) for (const f of V) for (const c of [...v.roles.cat, leg].filter(Boolean)) { const a = splitAgg(f), g = c.startsWith('Calendar') ? '' : grainProblem(c, a ? `${a.agg}:${a.col}` : f); if (g) return { ...base, kind: 'error', say: g }; }
  const ctx = contextOf(X.m, list), pctx = hl ? contextOf(X.m, [...list, { f: hl }]) : null, M = [...V, ...v.roles.tip].map(exprOf), names = V.map(f => label(X, f));
  try {
    if (v.type === 'card') return { ...base, kind: 'ok', names, rows: [], total: V.map(f => evaluate(X.m, exprOf(f), ctx)) };
    if (v.type === 'table') { const by = v.roles.cat; if (!V.length) { const g = visual(X.m, { by, measures: [`COUNTROWS( ${X.fact} )`], base: ctx }); return { ...base, kind: 'ok', names, by, rows: sortRows(g.rows.map(r => ({ keys: r.keys, vals: [] })), v), total: null }; } if (!by.length) { const t = V.map(f => evaluate(X.m, exprOf(f), ctx)); return { ...base, kind: 'ok', names, by, rows: [{ keys: [], vals: t }], total: null }; } const g = visual(X.m, { by, measures: V.map(exprOf), base: ctx, total: true }); return { ...base, kind: 'ok', names, by, rows: sortRows(g.rows.map(r => ({ keys: r.keys, vals: r.values })), v), total: g.total }; }
    const n = V.length;
    if (!cat && !leg) { const t = M.map(e => evaluate(X.m, e, ctx)), q = pctx ? V.map(f => evaluate(X.m, exprOf(f), pctx)) : null; return { ...base, kind: 'ok', names, rows: t.slice(0, n).every(x => x === null) ? [] : [{ key: null, label: '', vals: t.slice(0, n), parts: q, tips: t.slice(n) }], total: t.slice(0, n) }; }
    if (leg) { const g = visual(X.m, { by: cat ? [cat, leg] : [leg], measures: M, base: ctx, total: true }), q = pctx ? new Map(visual(X.m, { by: cat ? [cat, leg] : [leg], measures: [M[0]], base: pctx }).rows.map(r => [JSON.stringify(r.keys), r.values[0]])) : null, at = cat ? 1 : 0, S2 = [...new Set(g.rows.map(r => r.keys[at]))].sort(cmp), K = cat ? [...new Set(g.rows.map(r => r.keys[0]))] : [null]; if (S2.length > 6) return { ...base, kind: 'error', say: `${label(X, leg)} has ${S2.length} values. More than six colours cannot be told apart. Put this field on the axis instead.` };
      const tot = cat ? new Map(visual(X.m, { by: [cat], measures: M, base: ctx }).rows.map(r => [r.keys[0], r.values])) : null, rows = K.map(k => { const get = s => g.rows.find(r => r.keys[at] === s && (!cat || r.keys[0] === k)); return { key: k, label: cat ? keyText(cat, k) : '', vals: S2.map(s => get(s)?.values[0] ?? null), parts: q ? S2.map(s => q.get(JSON.stringify(cat ? [k, s] : [s])) ?? null) : null, tips: (cat ? tot.get(k) : g.total).slice(1), sum: (cat ? tot.get(k) : g.total)[0] }; }); return { ...base, kind: 'ok', names: S2.map(s => keyText(leg, s)), legend: leg, series: S2, rows: sortRows(rows, v), total: g.total.slice(0, 1) }; }
    const g = visual(X.m, { by: [cat], measures: M, base: ctx, total: true }), q = pctx ? new Map(visual(X.m, { by: [cat], measures: V.map(exprOf), base: pctx }).rows.map(r => [r.keys[0], r.values])) : null;
    const rows = g.rows.filter(r => r.values.slice(0, n).some(x => x !== null)).map(r => ({ key: r.keys[0], label: keyText(cat, r.keys[0]), vals: r.values.slice(0, n), parts: q ? q.get(r.keys[0]) || V.map(() => null) : null, tips: r.values.slice(n) }));
    return { ...base, kind: 'ok', names, rows: sortRows(rows, v), total: g.total.slice(0, n) };
  } catch (e) { return { ...base, kind: 'error', say: e.message }; }
}
function sortRows(rows, v) { const s = sortOf(v), d = s.dir === 'desc' ? -1 : 1, key = r => r.keys ? r.keys[0] ?? null : r.key; return rows.sort((a, b) => s.by === 'val' && a.vals.length ? d * cmp(a.sum ?? a.vals[0], b.sum ?? b.vals[0]) || cmp(key(a), key(b)) : d * cmp(key(a), key(b))); }
const SCALE = { none: [1, ''], k: [1e3, 'K'], m: [1e6, 'M'] };
/** The text of a number: the format of the measure first, then the display units and decimals of the visual. */
export function valueText(doc, v, f, x) {
  if (x === null || x === undefined) return '(Blank)'; const q = fmtOf(doc, f); if (typeof x !== 'number') return formatValue(x);
  if (q.k === 'percent') return formatValue(x, fmtString({ k: 'percent', d: v?.dec ?? q.d })); const u = v?.units && v.units !== 'auto' ? v.units : v?.units === 'auto' && v.type !== 'table' ? Math.abs(x) >= 1e6 ? 'm' : Math.abs(x) >= 1e4 ? 'k' : 'none' : 'none', [div, s] = SCALE[u];
  if (div === 1) return v?.dec == null ? formatValue(x, fmtString(q)) : formatValue(x, fmtString({ k: 'decimal', d: v.dec })); return formatValue(x / div, fmtString({ k: 'decimal', d: v?.dec ?? 1 })) + s;
}
/** How many source rows the filters leave, and what they do to each measure. */
export function impact(X, list, fields) { const T = X.fact, all = X.m.tables[T].n, on = visibleRows(X.m, T, contextOf(X.m, list)).length; return { rows: on, all, table: T, values: fields.map(f => ({ f, name: label(X, f), before: evaluate(X.m, exprOf(f), makeContext(X.m, {})), after: evaluate(X.m, exprOf(f), contextOf(X.m, list)) })) }; }
/** Takes a measure of the form DIVIDE( a, b ) apart, so the inspector can show both amounts. */
export function parts(X, f) { const F = X.def.measures[f]; if (!F) return null; const m = /^DIVIDE\(\s*(\[[^\]]+\])\s*,\s*(\[[^\]]+\])\s*\)$/.exec(F.trim()); return m ? { num: m[1], den: m[2] } : null; }
export const sourceRows = (X, list, table = X.fact) => { const T = X.m.tables[table]; return visibleRows(X.m, table, contextOf(X.m, list)).map(i => T.rows[i]); };
