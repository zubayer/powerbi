// Values and drawings of the learner's report. The DAX engine calculates the page, and report-model.js recounts it with plain loops.
import { h, dataTable, card, inline } from './ui.js'; import { coreDef, asModel, loadCsv } from './plant.js'; import { evaluate, visual, makeContext, formatValue } from './engine/dax.js'; import { MEASURES } from '../content/measures.js'; import * as C from './charts.js';
import { FIELDS, engineFilters, valueExpr, valueLabel, valueUnit, splitValue, grainProblem, periodLabel, ym, tally, independentValue, CHART_TYPES } from './report-model.js';
const FMT = Object.fromEntries(MEASURES.map(m => [m.name, m.fmt])); export const fmtOf = v => splitValue(v) ? (v.startsWith('AVERAGE') ? '#,0.0' : '#,0') : FMT[v] || '#,0';
let ready; export const loadReport = () => ready ||= coreDef().then(def => ({ def, m: asModel(def) })).catch(e => { ready = null; throw e; });
const expr = v => /^[A-Z]+:/.test(v) ? valueExpr(v) : v.includes('(') ? v : `[${v}]`;
export const valueOf = (X, r, v, extra = {}) => evaluate(X.m, expr(v), makeContext(X.m, { ...engineFilters(r), ...extra }));
export const text = (v, f) => v === null ? '(Blank)' : formatValue(v, f);
export const split = (X, r, by, values) => visual(X.m, { by: [by], measures: [].concat(values).map(expr), filters: engineFilters(r), total: true });
export const topReasons = (X, r) => split(X, r, 'Reason[Reason]', 'Event Minutes').rows.filter(x => x.keys[0]).map(x => ({ key: x.keys[0], value: x.values[0] || 0, text: text(x.values[0], '#,0') })).sort((a, b) => b.value - a.value);
const near = (a, b) => a === b || (a !== null && b !== null && Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)));
/** Independent checks of the current page. Each one has two sources and a result. */
export function checks(X, r) {
  const t = tally(X.def, r), out = [], add = (name, a, b, f, note) => out.push({ name, a: text(a, f), b: text(b, f), ok: near(a, b), note });
  for (const v of ['Total Units', 'Good Units', 'Event Minutes', 'Downtime Minutes', 'Availability', 'Performance', 'OEE']) add(`${v}: report and separate count`, valueOf(X, r, v), independentValue(X.def, r, v), fmtOf(v));
  const used = [...r.cards, ...r.charts.map(c => c?.value)].filter(v => v && !['Total Units', 'Good Units', 'Event Minutes', 'Downtime Minutes', 'Availability', 'Performance', 'OEE'].includes(v)); for (const v of new Set(used)) add(`${valueLabel(v)}: report and separate count`, valueOf(X, r, v), independentValue(X.def, r, v), fmtOf(v));
  add('Good + defective = total units', t.good + t.bad, t.units, '#,0'); add('Stop events and run downtime agree', t.minutes, t.down, '#,0', 'Two grains, one total.'); add('Every run ID is unique', t.ids.size, t.runs, '#,0');
  add('OEE = availability × performance × quality', t.planned && t.ideal ? (t.planned - t.down) / t.planned * t.ideal / (t.planned - t.down) * t.idealGood / t.ideal : null, t.planned ? t.idealGood / t.planned : null, '0.0%'); return { rows: out, t };
}
export const expectedMonths = r => r.period === 'all' ? 24 : r.period.length === 4 ? 12 : 1;
export async function evidenceText(D, r) { const X = await loadReport(), f = (e, extra) => text(valueOf(X, r, e, extra), e.includes('(') ? '#,0' : fmtOf(e)), k = checks(X, r), x = { months: k.t.months.size, first: k.t.first, last: k.t.last, checks: k.rows.length, ok: k.rows.filter(c => c.ok).length, units: k.t.units.toLocaleString('en-US') }; return `${D.save.say(f, r, topReasons(X, r), x)} Period: ${periodLabel(r.period)}.`.replace(/\.\./g, '.'); }
export const chartTitle = c => `${valueLabel(c.value)} by ${FIELDS[c.by].toLowerCase()}`;
/** One chart of the report, with labels, units and a table behind it. */
export function drawChart(X, r, c, o = {}) {
  const bad = grainProblem(c.by, c.value); if (bad) return h('div', { cls: 'fb bad' }, h('strong', null, 'This split is not valid. '), bad);
  const month = c.by === 'Calendar[YearMonth]', tgt = r.target && month && c.value === 'Good Units', v = split(X, r, c.by, tgt ? [c.value, 'Target Units'] : c.value), R = v.rows.filter(x => x.values.some(y => y !== null)).map(x => ({ label: month ? ym(x.keys[0]) : x.keys[0] ?? '(Blank)', value: x.values[0], t: x.values[1] })), title = chartTitle(c), sub = valueUnit(c.value), fmt = fmtOf(c.value), name = valueLabel(c.value);
  if (!R.length) return h('p', { cls: 'muted' }, 'No data for this selection.'); const w = o.w || 520;
  if (c.type === 'table') return dataTable({ columns: [FIELDS[c.by], name], rows: [...R.map(x => [x.label, x.value]), ['Total', v.total[0]]], formats: { [name]: fmt } }, { caption: `${title}, ${sub}`, download: false, highlight: (_, i) => i === R.length ? true : null });
  if (c.type === 'pareto') return splitValue(c.value) && !c.value.startsWith('SUM') || fmt.includes('%') ? h('div', { cls: 'fb bad' }, h('strong', null, 'A Pareto chart needs amounts that add up. '), 'Choose units, minutes or stops.') : C.pareto({ title, sub, data: R.map(x => ({ label: x.label, value: x.value })), valueName: name, fmt, w });
  if (c.type === 'bar') return C.bars({ title, sub, data: (month ? R : [...R].sort((a, b) => b.value - a.value)).map(x => ({ label: x.label, value: x.value })), valueName: name, fmt, w });
  const series = [{ name, values: R.map(x => x.value) }, ...(tgt ? [{ name: 'Target Units', values: R.map(x => x.t), c: 2, dash: true }] : [])], P = { title, sub, labels: R.map(x => x.label), series, fmt, w }; return c.type === 'line' ? C.lines(P) : C.columns(P);
}
/** The part of the report that a saved daily choice changed. */
export async function slotPreview(el, r, show, evidence) {
  el.append(h('div', { cls: 'fb good' }, h('strong', null, '✓ Saved in your report. '), evidence)); const [k, i] = show.split(':'), box = h('div', { cls: 'lab' }, h('div', { cls: 'lab-h' }, h('strong', null, 'This is in your report now'), h('span', { cls: 'sim' }, 'Browser simulation, synthetic data'))), plain = { period: () => `Period: ${periodLabel(r.period)}`, title: () => r.title, rule: () => r.rule, limit: () => r.limit, access: () => r.access, refresh: () => r.refresh, line: () => `Focus of the recommendation: ${r.reco.line}`, slicers: () => `Slicers: ${r.slicers.map(s => FIELDS[s]).join(', ')}`, detail: () => r.detail === 'long' ? 'Detail table: the ten longest stops' : 'Detail table: the ten most recent stops' }[k]; el.append(box);
  if (plain) { box.append(h('p', null, plain())); return; } const X = await loadReport(); if (!el.isConnected && !box.isConnected) return; const v = r.cards[+i]; box.append(k === 'card' ? h('div', { cls: 'cards' }, card(valueLabel(v), text(valueOf(X, r, v), fmtOf(v)), valueUnit(v))) : drawChart(X, r, r.charts[+i]));
}
export const promised = () => loadCsv('inventory/order_lines.csv').then(t => { const i = t.columns.indexOf('PromisedDate'); return t.rows.filter(r => String(Array.isArray(r) ? r[i] : r.PromisedDate).startsWith('2026-01')).length; });
