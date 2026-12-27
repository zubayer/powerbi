// The Studio report as plain data: pages, visuals, field roles, formats, filters. No DOM and no network here.
import { isSet, meta } from './sets.js'; import { CHART_TYPES, SLICERS, FIELDS } from '../report-fields.js'; import { isValue, isPeriod } from '../report-model.js';
export const W = 1280, H = 720, SNAP = 10, MIN = { w: 100, h: 60 }, MAX_PAGES = 8, MAX_VISUALS = 24;
export const TYPES = { column: 'Clustered column chart', bar: 'Clustered bar chart', line: 'Line chart', card: 'Card', table: 'Table', slicer: 'Slicer', pareto: 'Pareto chart' };
export const GALLERY = ['column', 'bar', 'line', 'card', 'table', 'slicer'];
const AXIS = (cat, val) => [{ k: 'cat', name: cat, max: 1 }, { k: 'val', name: val, max: 3 }, { k: 'legend', name: 'Legend', max: 1 }, { k: 'tip', name: 'Tooltips', max: 3 }];
/** Field wells of each visual, with the names that Power BI uses. cat takes a column that names groups, val takes a number. */
export const WELLS = { column: AXIS('X-axis', 'Y-axis'), bar: AXIS('Y-axis', 'X-axis'), line: AXIS('X-axis', 'Y-axis'), card: [{ k: 'val', name: 'Values', max: 4 }], table: [{ k: 'cols', name: 'Columns', max: 8 }], slicer: [{ k: 'cat', name: 'Field', max: 1 }], pareto: [{ k: 'cat', name: 'X-axis', max: 1 }, { k: 'val', name: 'Column y-axis', max: 1 }] };
export const AGG = { SUM: 'Sum', AVERAGE: 'Average', MAX: 'Maximum', MIN: 'Minimum', COUNT: 'Count' };
export const splitAgg = f => { const m = /^(SUM|AVERAGE|MAX|MIN|COUNT):(.+)$/.exec(f || ''); return m ? { agg: m[1], col: m[2] } : null; };
/** What a field is in a dataset: cat (names groups), num (a number column), val (a measure or an aggregated column). */
export function kindOf(set, f) { const s = splitAgg(f), D = typeof set === 'string' ? meta(set) : set; if (!D || typeof f !== 'string') return null; return s ? Object.hasOwn(D.cols, s.col) ? 'val' : null : Object.hasOwn(D.cats, f) ? 'cat' : Object.hasOwn(D.cols, f) ? 'num' : Object.hasOwn(D.measures, f) ? 'val' : null; }
export function label(set, f) { const s = splitAgg(f), D = typeof set === 'string' ? meta(set) : set; return s ? `${AGG[s.agg]} of ${D.cols[s.col] || s.col}` : D.cats[f] || D.cols[f] || f; }
export const exprOf = f => { const s = splitAgg(f); return s ? `${s.agg}( ${s.col} )` : `[${f}]`; };
const isObj = x => x && typeof x === 'object' && !Array.isArray(x), str = (x, n) => typeof x === 'string' ? x.slice(0, n) : '', num = (x, a, b, d) => Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : d;
export const FORMATS = { general: 'General', whole: 'Whole number', decimal: 'Decimal number', percent: 'Percentage' };
export const fmtString = f => f.k === 'general' ? undefined : (f.k === 'percent' ? '0' : '#,0') + (f.d && f.k !== 'whole' ? '.' + '0'.repeat(f.d) : '') + (f.k === 'percent' ? '%' : '');
export function fmtDefault(set, f) { const s = splitAgg(f), D = typeof set === 'string' ? meta(set) : set, x = s ? (s.agg === 'AVERAGE' ? '#,0.0' : '#,0') : D.measures[f]?.fmt || '#,0'; if (x === 'general') return { k: 'general', d: 0 }; const d = (/\.(0+)/.exec(x)?.[1] || '').length; return { k: x.includes('%') ? 'percent' : d ? 'decimal' : 'whole', d }; }
export const fmtOf = (doc, f) => doc.fmt[f] || fmtDefault(doc.data, f);
export const page = (id, name) => ({ id, name, filters: {}, detail: '', visuals: [] });
export const emptyDoc = (data = 'plant', name = 'Page 1') => ({ v: 1, data, n: 1, fmt: {}, filters: {}, pages: [page('p1', name)] });
const SIZE = { card: [240, 110], slicer: [200, 170], table: [420, 260] };
export function newVisual(type, id, at = {}) { const [w, h] = SIZE[type] || [460, 280]; return { id, type, x: at.x ?? 20, y: at.y ?? 20, w: at.w ?? w, h: at.h ?? h, roles: { cat: [], val: [], legend: [], tip: [] }, title: null, showTitle: true, units: 'auto', dec: null, labels: type === 'column' || type === 'bar', sort: null, axis: { x: true, y: true, min: null, max: null }, filters: {}, ix: {}, sel: null }; }
export const allFields = v => [...v.roles.cat, ...v.roles.val, ...v.roles.legend, ...v.roles.tip];
export const wellFields = (v, k) => k === 'cols' ? [...v.roles.cat, ...v.roles.val] : v.roles[k];
export const isReady = v => v.type === 'slicer' ? !!v.roles.cat[0] : v.type === 'card' ? !!v.roles.val[0] : v.type === 'table' ? wellFields(v, 'cols').length > 0 : !!v.roles.val[0];
export function autoTitle(set, v) { const D = typeof set === 'string' ? meta(set) : set, V = v.roles.val.map(f => label(D, f)), c = v.roles.cat[0]; if (v.type === 'slicer') return c ? label(D, c) : 'Slicer'; if (!V.length && !c) return TYPES[v.type]; const t = V.length ? V.slice(0, 2).join(' and ') : ''; return c ? t ? `${t} by ${label(D, c)}${v.roles.legend[0] ? ` and ${label(D, v.roles.legend[0])}` : ''}` : label(D, c) : t; }
export const titleOf = (doc, v) => v.title ?? autoTitle(doc.data, v);
export const visualOf = (doc, id) => { for (const p of doc.pages) { const v = p.visuals.find(x => x.id === id); if (v) return v; } return null; };
export const pageOf = (doc, vid) => doc.pages.find(p => p.visuals.some(v => v.id === vid));

/* ---- fields into wells ---- */
const numToVal = f => 'SUM:' + f;
/** Checks one destination before anything changes. Returns {ok} or {ok:false, why, fix}: fix names the well that does take the field. */
export function canPlace(set, v, f, k) {
  const wells = WELLS[v.type], w = wells.find(x => x.k === k), kind = kindOf(set, f), n = label(set, f); if (!w || !kind) return { ok: false, why: 'This field does not exist here.' };
  const good = wells.find(x => kind === 'cat' ? ['cat', 'cols'].includes(x.k) : ['val', 'cols'].includes(x.k));
  if (v.type === 'slicer' && kind !== 'cat') return { ok: false, why: `${n} is a number. A slicer in this lab lists the values of a column that names groups, such as ${Object.values(meta(set.id || set).cats)[0]}.` };
  if (v.type === 'card' && kind === 'cat') return { ok: false, why: `${n} names groups. A card shows a number, so it needs a measure in Values.` };
  if (kind === 'cat' && (k === 'val' || k === 'tip')) return { ok: false, why: `${n} names groups and is not a number. It belongs on ${good.name}. Power BI would count its values here, and that answers another question.`, fix: good?.k };
  if (kind !== 'cat' && (k === 'cat' || k === 'legend')) return { ok: false, why: `${n} is a number that Power BI calculates for each group. It belongs on ${good.name}. ${k === 'legend' ? 'Legend' : w.name} needs a field that names groups.`, fix: good?.k };
  if (k === 'legend' && v.roles.val.length > 1) return { ok: false, why: 'A chart with several measures already uses the colours for the measures. Remove the other measures first, then add a Legend.' };
  if (k === 'val' && v.roles.legend.length && v.roles.val.length && !v.roles.val.includes(f)) return { ok: false, why: 'This chart has a Legend, so it takes one measure. Remove the Legend first, or replace the measure.' };
  if (k === 'legend' && v.roles.cat[0] === f) return { ok: false, why: `${n} is already on the axis. Choose another field for the Legend.` };
  return { ok: true };
}
/** Puts a field into a well. A full well with one place replaces its field. Nothing is lost when the choice is not valid. */
export function place(set, v, f, k) {
  const c = canPlace(set, v, f, k); if (!c.ok) return c; const kind = kindOf(set, f), key = k === 'cols' ? kind === 'cat' ? 'cat' : 'val' : k, w = WELLS[v.type].find(x => x.k === k), x = kind === 'num' ? numToVal(f) : f, L = v.roles[key];
  if (L.includes(x)) return { ok: false, why: `${label(set, x)} is already there.` };
  if (w.max === 1) v.roles[key] = [x]; else if (wellFields(v, k).length >= w.max) return { ok: false, why: `${w.name} takes at most ${w.max} fields in this lab. Remove one first.` }; else L.push(x);
  if (v.type === 'slicer') v.sel = null; if (key === 'cat') v.sort = null; return { ok: true };
}
/** The natural well for a field, used when a field is dropped on the visual itself. */
export const autoWell = (set, v, f) => { const cat = kindOf(set, f) === 'cat', W1 = WELLS[v.type]; if (W1[0].k === 'cols') return 'cols'; if (cat) return v.roles.cat.length && W1.some(w => w.k === 'legend') && canPlace(set, v, f, 'legend').ok ? 'legend' : W1.some(w => w.k === 'cat') ? 'cat' : 'val'; return W1.some(w => w.k === 'val') ? 'val' : 'cat'; };
export function removeField(v, k, f) { for (const key of k === 'cols' ? ['cat', 'val'] : [k]) v.roles[key] = v.roles[key].filter(x => x !== f); if (v.type === 'slicer') v.sel = null; if (v.sort?.by === 'val' && !v.roles.val.length) v.sort = null; }
export function moveField(v, k, f, d) { for (const key of k === 'cols' ? ['cat', 'val'] : [k]) { const L = v.roles[key], i = L.indexOf(f), j = i + d; if (i >= 0 && j >= 0 && j < L.length) [L[i], L[j]] = [L[j], L[i]]; } }
/** Changes the type and keeps every field that the new type can hold. Returns the fields that had to leave. */
export function setType(v, type) { const had = allFields(v), R = v.roles, W1 = WELLS[type], has = k => W1.some(w => w.k === k), cols = has('cols'); v.type = type; if (!has('cat') && !cols) R.cat = []; if (!has('val') && !cols) R.val = []; if (!has('legend')) R.legend = []; if (!has('tip')) R.tip = []; if (!cols && R.cat.length > 1) R.cat = R.cat.slice(0, 1); for (const w of W1) if (w.k === 'val') R.val = R.val.slice(0, w.max); v.sel = null; v.sort = null; return had.filter(f => !allFields(v).includes(f)); }

/* ---- layout ---- */
const snap = n => Math.round(n / SNAP) * SNAP;
export function fit(v) { v.w = num(snap(v.w), MIN.w, W, 200); v.h = num(snap(v.h), MIN.h, H, 100); v.x = num(snap(v.x), 0, W - v.w, 0); v.y = num(snap(v.y), 0, H - v.h, 0); return v; }
const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
export function freeSpot(p, w, h) { for (let y = 20; y + h <= H; y += 20) for (let x = 20; x + w <= W; x += 20) if (!p.visuals.some(v => hit({ x: x - 10, y: y - 10, w: w + 20, h: h + 20 }, v))) return { x, y }; const n = p.visuals.length; return { x: 40 + n * 20 % 400, y: 40 + n * 20 % 300 }; }
export function insert(doc, pid, type, at) { const p = doc.pages.find(x => x.id === pid); if (p.visuals.length >= MAX_VISUALS) return null; const [w, h] = SIZE[type] || [460, 280], v = newVisual(type, 'v' + (++doc.n), at || freeSpot(p, w, h)); p.visuals.push(fit(v)); return v; }
export function duplicate(doc, vid) { const p = pageOf(doc, vid), v = visualOf(doc, vid); if (!v || p.visuals.length >= MAX_VISUALS) return null; const c = structuredClone(v); delete c.slot; c.id = 'v' + (++doc.n); c.ix = {}; c.x += 20; c.y += 20; p.visuals.push(fit(c)); return c; }
export function remove(doc, vid) { const p = pageOf(doc, vid); if (!p) return; p.visuals = p.visuals.filter(v => v.id !== vid); for (const v of p.visuals) delete v.ix[vid]; }
export const ALIGN = { left: 'Align left', center: 'Align center', right: 'Align right', top: 'Align top', middle: 'Align middle', bottom: 'Align bottom' };
/** Aligns to the nearest edge of the page, or to another visual when one is given. */
export function align(v, how, to) { const b = to || { x: 20, y: 20, w: W - 40, h: H - 40 }; if (how === 'left') v.x = b.x; if (how === 'right') v.x = b.x + b.w - v.w; if (how === 'center') v.x = b.x + (b.w - v.w) / 2; if (how === 'top') v.y = b.y; if (how === 'bottom') v.y = b.y + b.h - v.h; if (how === 'middle') v.y = b.y + (b.h - v.h) / 2; return fit(v); }
export function resetVisual(v) { const d = newVisual(v.type, v.id); for (const k of ['title', 'showTitle', 'units', 'dec', 'labels', 'sort', 'axis']) v[k] = d[k]; }
export function addPage(doc, name) { if (doc.pages.length >= MAX_PAGES) return null; const p = page('p' + (++doc.n), name || `Page ${doc.pages.length + 1}`); doc.pages.push(p); return p; }
export const defaultIx = (src, dst) => dst.type === 'column' || dst.type === 'bar' ? 'highlight' : 'filter';
export const canHighlight = v => v.type === 'column' || v.type === 'bar';
export const ixOf = (src, dst) => src.ix[dst.id] || defaultIx(src, dst);

/* ---- saved files ---- */
const vals = a => Array.isArray(a) ? [...new Set(a.filter(x => typeof x === 'string' || Number.isFinite(x)).map(x => typeof x === 'string' ? x.slice(0, 60) : x))].slice(0, 60) : [];
const cleanFilters = (set, x) => { const o = {}; if (isObj(x)) for (const c of Object.keys(meta(set).cats)) if (Object.hasOwn(x, c)) { const a = vals(x[c]); if (a.length) o[c] = a; } return o; };
/** Rebuilds a Studio report from untrusted JSON. Unknown parts are dropped, and null means that it cannot be used. */
export function cleanDoc(x) {
  if (!isObj(x) || x.v !== 1 || !isSet(x.data) || !Array.isArray(x.pages) || !x.pages.length) return null; const D = meta(x.data), d = { v: 1, data: x.data, n: 1, fmt: {}, filters: cleanFilters(x.data, x.filters), pages: [] }, ids = new Set(); let top = 1;
  const id = (s, c) => { let t = typeof s === 'string' && new RegExp(`^${c}\\d{1,5}$`).test(s) && !ids.has(s) ? s : null; if (!t) { let k = 90000; while (ids.has(c + k)) k++; t = c + k; } ids.add(t); top = Math.max(top, +t.slice(1)); return t; };
  if (isObj(x.fmt)) for (const [f, q] of Object.entries(x.fmt)) if (kindOf(D, f) === 'val' && isObj(q) && Object.hasOwn(FORMATS, q.k)) d.fmt[f] = { k: q.k, d: Math.round(num(q.d, 0, 4, 0)) };
  for (const p of x.pages.slice(0, MAX_PAGES)) { if (!isObj(p)) continue; const q = page(id(p.id, 'p'), str(p.name, 40).trim() || 'Page'); q.filters = cleanFilters(x.data, p.filters); if (Object.hasOwn(D.cats, p.detail)) q.detail = p.detail;
    for (const v of (Array.isArray(p.visuals) ? p.visuals : []).slice(0, MAX_VISUALS)) { if (!isObj(v) || !Object.hasOwn(TYPES, v.type)) continue; const n = newVisual(v.type, id(v.id, 'v')), R = isObj(v.roles) ? v.roles : {};
      for (const k of ['x', 'y', 'w', 'h']) n[k] = num(v[k], 0, 1280, n[k]); fit(n); for (const k of ['cat', 'val', 'legend', 'tip']) { const want = k === 'cat' || k === 'legend' ? 'cat' : 'val', w = WELLS[v.type].find(z => z.k === k || (z.k === 'cols' && (k === 'cat' || k === 'val'))); if (w && Array.isArray(R[k])) n.roles[k] = [...new Set(R[k].filter(f => kindOf(D, f) === want))].slice(0, w.max); } if (n.roles.val.length > 1) n.roles.legend = [];
      if (typeof v.title === 'string') n.title = v.title.slice(0, 80); n.showTitle = v.showTitle !== false; if (['auto', 'none', 'k', 'm'].includes(v.units)) n.units = v.units; if (Number.isFinite(v.dec)) n.dec = Math.round(num(v.dec, 0, 4, 0)); if (typeof v.labels === 'boolean') n.labels = v.labels;
      if (isObj(v.sort) && ['cat', 'val'].includes(v.sort.by) && ['asc', 'desc'].includes(v.sort.dir)) n.sort = { by: v.sort.by, dir: v.sort.dir }; if (isObj(v.axis)) n.axis = { x: v.axis.x !== false, y: v.axis.y !== false, min: Number.isFinite(v.axis.min) ? v.axis.min : null, max: Number.isFinite(v.axis.max) ? v.axis.max : null };
      n.filters = cleanFilters(x.data, v.filters); if (isObj(v.ix)) for (const [t, m] of Object.entries(v.ix)) if (/^v\d{1,5}$/.test(t) && ['filter', 'highlight', 'none'].includes(m)) n.ix[t] = m; if (v.type === 'slicer' && (typeof v.sel === 'string' || Number.isFinite(v.sel))) n.sel = typeof v.sel === 'string' ? v.sel.slice(0, 60) : v.sel; if (typeof v.slot === 'string' && /^(card|chart):[0-3]$/.test(v.slot)) n.slot = v.slot; q.visuals.push(n); }
    d.pages.push(q); }
  if (!d.pages.length) return null; d.n = Math.max(top, num(x.n, 1, 99999, 1)); if (typeof x.base === 'string' && x.base.length < 4000) d.base = x.base; return d;
}

/* ---- one report in two editors ---- */
const simple = r => JSON.stringify({ p: r.period, s: r.slicers, f: r.filters, c: r.cards, g: r.charts, t: r.target });
const periodFilter = p => p === 'all' || !isPeriod(p) ? {} : p.length === 4 ? { 'Calendar[Year]': [+p] } : { 'Calendar[YearMonth]': [+p] };
const CARD_AT = i => ({ x: 20 + i * 310, y: 110, w: 300, h: 100 }), CHART_AT = i => ({ x: 20 + (i % 2) * 620, y: 220 + (i >> 1) * 250, w: 610, h: 240 }), SLICER_AT = i => ({ x: 20 + i * 220, y: 10, w: 210, h: 90 });
const fillChart = (v, c, target) => { v.type = c.type; v.roles = { cat: [c.by], val: [c.value], legend: [], tip: [] }; if (target && c.by === 'Calendar[YearMonth]' && c.value === 'Good Units' && ['column', 'line'].includes(c.type)) v.roles.val.push('Target Units'); };
/** Opens the stored report in the Studio. Only the parts that the simple builder changed since the last Studio save are taken over. */
export function toStudio(r) {
  let d = r.studio && cleanDoc(r.studio); const fresh = !d; if (fresh) d = emptyDoc('plant', 'Overview'); if (d.data !== 'plant') d = emptyDoc('plant', 'Overview'); const now = JSON.parse(simple(r)); let was = null; try { was = d.base ? JSON.parse(d.base) : null; } catch { was = null; } was ||= { p: null, s: [], f: {}, c: [], g: [], t: false };
  const P = d.pages[0], same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null), bySlot = s => d.pages.flatMap(p => p.visuals).find(v => v.slot === s), spot = at => P.visuals.some(v => hit(at, v)) ? { ...at, ...freeSpot(P, at.w, at.h) } : at;
  if (!same(now.p, was.p)) { delete d.filters['Calendar[Year]']; delete d.filters['Calendar[YearMonth]']; Object.assign(d.filters, periodFilter(now.p)); }
  now.c.forEach((c, i) => { if (same(c, was.c?.[i])) return; const s = 'card:' + i; let v = bySlot(s); if (!c) { if (v) remove(d, v.id); return; } if (!v) { v = insert(d, P.id, 'card', spot(CARD_AT(i))); if (!v) return; v.slot = s; } v.roles.val = [c]; });
  now.g.forEach((g, i) => { if (same(g, was.g?.[i]) && same(now.t, was.t)) return; const s = 'chart:' + i; let v = bySlot(s); if (!g) { if (v) remove(d, v.id); return; } if (!v) { v = insert(d, P.id, g.type, spot(CHART_AT(i))); if (!v) return; v.slot = s; } fillChart(v, g, now.t); });
  SLICERS.forEach((c, i) => { let v = P.visuals.find(x => x.type === 'slicer' && x.roles.cat[0] === c); const on = now.s.includes(c), before = (was.s || []).includes(c); if (on !== before) { if (on && !v) { v = insert(d, P.id, 'slicer', spot(SLICER_AT(i))); if (v) v.roles.cat = [c]; } else if (!on && v) { remove(d, v.id); v = null; } } if (!same(now.f[c] || '', was.f?.[c] || '')) { if (v) v.sel = now.f[c] || null; else if (now.f[c]) P.filters[c] = [now.f[c]]; else delete P.filters[c]; } });
  d.base = simple(r); return d;
}
/** Writes a Studio report back. Visuals that the simple builder can show go into its places, and the rest stays in the Studio part. */
export function fromStudio(r, d) {
  const P = d.pages[0], all = d.pages.flatMap(p => p.visuals), out = { ...r, cards: [null, null, null, null], charts: [null, null, null, null] }, asCard = v => v.type === 'card' && isValue(v.roles.val[0]) ? v.roles.val[0] : null, asChart = v => Object.hasOwn(CHART_TYPES, v.type) && Object.hasOwn(FIELDS, v.roles.cat[0]) && isValue(v.roles.val[0]) ? { type: v.type, by: v.roles.cat[0], value: v.roles.val[0] } : null;
  const put = v => { const c = asCard(v), g = asChart(v), kind = c ? 'card' : g ? 'chart' : null; if (!kind) { delete v.slot; return; } const L = kind === 'card' ? out.cards : out.charts; if (v.slot && (!v.slot.startsWith(kind + ':') || L[+v.slot.split(':')[1]])) delete v.slot; if (!v.slot) { const taken = new Set(all.map(x => x.slot)), i = [0, 1, 2, 3].find(k => !taken.has(`${kind}:${k}`) && !L[k]); if (i === undefined || !P.visuals.includes(v)) return; v.slot = `${kind}:${i}`; } L[+v.slot.split(':')[1]] = c || g; };
  all.filter(v => v.slot).forEach(put); P.visuals.filter(v => !v.slot).forEach(put);
  const y = d.filters['Calendar[Year]'], m = d.filters['Calendar[YearMonth]']; out.period = m?.length === 1 && isPeriod(String(m[0])) ? String(m[0]) : y?.length === 1 && isPeriod(String(y[0])) ? String(y[0]) : 'all';
  const S = P.visuals.filter(v => v.type === 'slicer'); out.slicers = SLICERS.filter(c => S.some(v => v.roles.cat[0] === c)); out.filters = {}; for (const c of SLICERS) { const s = S.find(v => v.roles.cat[0] === c), f = P.filters[c]; if (s?.sel) out.filters[c] = s.sel; else if (!s && f?.length === 1) out.filters[c] = f[0]; }
  out.target = all.some(v => v.slot && v.roles.val[0] === 'Good Units' && v.roles.val[1] === 'Target Units'); d.base = simple(out); out.studio = d; return out;
}
/** What the simple builder cannot show. It lists these parts, so nobody thinks that they are gone. */
export function studioOnly(d) { if (!d) return []; const out = [], extra = d.pages.flatMap(p => p.visuals).filter(v => !v.slot && !(v.type === 'slicer' && SLICERS.includes(v.roles.cat[0]) && d.pages[0].visuals.includes(v))).length; if (extra) out.push(`${extra} more visual${extra > 1 ? 's' : ''}`); if (d.pages.length > 1) out.push(`${d.pages.length} pages`); if (d.pages.some(p => Object.keys(p.filters).length || p.visuals.some(v => Object.keys(v.filters).length))) out.push('page and visual filters'); out.push('positions, titles and formats'); return out; }

/* ---- undo ---- */
export class History {
  constructor(doc, max = 80) { this.now = JSON.stringify(doc); this.past = []; this.next = []; this.max = max; }
  push(doc) { const s = JSON.stringify(doc); if (s === this.now) return false; this.past.push(this.now); if (this.past.length > this.max) this.past.shift(); this.now = s; this.next = []; return true; }
  undo() { if (!this.past.length) return null; this.next.push(this.now); this.now = this.past.pop(); return JSON.parse(this.now); }
  redo() { if (!this.next.length) return null; this.past.push(this.now); this.now = this.next.pop(); return JSON.parse(this.now); }
}
