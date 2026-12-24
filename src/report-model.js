// The learner's one-page report as plain data: allowed choices, validation of saved drafts, and totals
// recalculated with ordinary loops, separate from the DAX engine. No DOM and no network here.
export const REPORT_VERSION = 1, REPORT_KIND = 'browser-report';
export const FIELDS = { 'Line[LineName]': 'Line', 'Shift[ShiftName]': 'Shift', 'Product[ProductName]': 'Product', 'Calendar[YearMonth]': 'Month', 'Reason[Reason]': 'Stop reason' };
export const SLICERS = ['Line[LineName]', 'Shift[ShiftName]', 'Product[ProductName]'];
export const MEASURE_NAMES = ['Total Units', 'Good Units', 'Defective Units', 'Defect Rate', 'Planned Minutes', 'Downtime Minutes', 'Run Minutes', 'Availability', 'Performance', 'OEE', 'Runs', 'Stops', 'Event Minutes', 'Target Units', 'Variance %'];
export const COLUMNS = { 'Production[ProducedUnits]': 'Units per run', 'Production[DefectiveUnits]': 'Defects per run', 'Production[DowntimeMinutes]': 'Downtime per run', 'Downtime[DurationMinutes]': 'Minutes per stop' };
export const AGGS = { SUM: 'Sum', AVERAGE: 'Average', MAX: 'Maximum', MIN: 'Minimum', COUNT: 'Count' };
export const CHART_TYPES = { bar: 'Bar chart', column: 'Column chart', line: 'Line chart', table: 'Table', pareto: 'Pareto chart' };
export const CARD_SLOTS = 4, CHART_SLOTS = 4;
export const UNITS = { 'Total Units': 'units', 'Good Units': 'units', 'Defective Units': 'units', 'Defect Rate': '% of units', 'Planned Minutes': 'minutes', 'Downtime Minutes': 'minutes', 'Run Minutes': 'minutes', Availability: '% of planned minutes', Performance: '% of run minutes', OEE: '% of planned minutes', Runs: 'runs', Stops: 'stop events', 'Event Minutes': 'minutes', 'Target Units': 'good units', 'Variance %': '% of target' };
const TIME = ['2024', '2025', 'all'], EVENT = new Set(['Stops', 'Event Minutes']), isEventCol = v => /:Downtime\[/.test(v);
/** A value is a measure name, or AGG:Table[Column] when the learner chooses a column and an aggregation. */
export const splitValue = v => { const m = /^([A-Z]+):(.+)$/.exec(v || ''); return m && AGGS[m[1]] && COLUMNS[m[2]] ? { agg: m[1], col: m[2] } : null; };
export const isValue = v => MEASURE_NAMES.includes(v) || !!splitValue(v);
export const valueExpr = v => { const s = splitValue(v); return s ? `${s.agg}( ${s.col} )` : v; };
export const valueLabel = v => { const s = splitValue(v); return s ? `${AGGS[s.agg]} of ${COLUMNS[s.col].toLowerCase()}` : v; };
export const valueUnit = v => { const s = splitValue(v); return s ? (s.agg === 'COUNT' ? 'rows' : /Minutes/.test(s.col) ? 'minutes' : 'units') : UNITS[v]; };
export const isEventGrain = v => EVENT.has(v) || isEventCol(v);
/** Fields that cannot filter the value. The chart would repeat the same total in every bar. */
export const grainProblem = (by, v) => by === 'Reason[Reason]' && v && !isEventGrain(v) ? `${valueLabel(v)} is recorded once per run. A stop reason belongs to a stop event, so it cannot split runs, and every bar would repeat the same total. Choose Event Minutes or Stops.` : /^(Target Units|Variance %)$/.test(v) && !['Line[LineName]', 'Calendar[YearMonth]'].includes(by) ? 'Targets exist per line and month only. This field cannot split them.' : '';
export const emptyReport = () => ({ v: REPORT_VERSION, title: 'Plant performance', period: '2025', filters: {}, slicers: [], cards: Array(CARD_SLOTS).fill(null), charts: Array(CHART_SLOTS).fill(null), target: false, detail: '', rule: '', access: '', refresh: '', reco: { reason: '', line: '', cut: 25, action: '' }, limit: '', talk: '', evidence: {} });
const isObj = x => x && typeof x === 'object' && !Array.isArray(x), str = (x, n) => typeof x === 'string' ? x.slice(0, n) : '';
export const isPeriod = p => TIME.includes(p) || /^202[45](0[1-9]|1[0-2])$/.test(p);
/** Rebuilds a report from untrusted JSON. Returns null when it is not a report of this version. */
export function cleanReport(x) {
  if (!isObj(x) || x.v !== REPORT_VERSION) return null; const r = emptyReport();
  r.title = str(x.title, 80) || r.title; if (isPeriod(x.period)) r.period = x.period;
  if (isObj(x.filters)) for (const c of SLICERS) if (typeof x.filters[c] === 'string') r.filters[c] = x.filters[c].slice(0, 60);
  if (Array.isArray(x.slicers)) r.slicers = SLICERS.filter(c => x.slicers.includes(c));
  if (Array.isArray(x.cards)) r.cards = r.cards.map((_, i) => isValue(x.cards[i]) ? x.cards[i] : null);
  if (Array.isArray(x.charts)) r.charts = r.charts.map((_, i) => { const c = x.charts[i]; return isObj(c) && Object.hasOwn(CHART_TYPES, c.type) && Object.hasOwn(FIELDS, c.by) && isValue(c.value) ? { type: c.type, by: c.by, value: c.value } : null; });
  r.target = x.target === true; r.detail = ['long', 'recent'].includes(x.detail) ? x.detail : ''; for (const k of ['rule', 'access', 'refresh']) r[k] = str(x[k], 300);
  if (isObj(x.reco)) { r.reco = { reason: str(x.reco.reason, 60), line: str(x.reco.line, 60), cut: Number.isFinite(x.reco.cut) ? Math.min(50, Math.max(5, Math.round(x.reco.cut))) : 25, action: str(x.reco.action, 600) }; }
  r.limit = str(x.limit, 600); r.talk = str(x.talk, 2000);
  if (isObj(x.evidence)) for (const [k, e] of Object.entries(x.evidence)) if (/^d(0[1-9]|1\d|20)$/.test(k) && isObj(e) && typeof e.t === 'string') r.evidence[k] = { t: e.t.slice(0, 400), at: Number.isFinite(e.at) ? e.at : 0 };
  return r;
}
export const reportFile = r => JSON.stringify({ app: 'powerbi-learning-lab', kind: REPORT_KIND, version: REPORT_VERSION, note: 'Layout of a browser simulation with synthetic data. This is not a Power BI file.', report: r }, null, 1);
export function readReportFile(text) {
  let x; try { x = JSON.parse(text); } catch { return { ok: false, error: 'The file is not valid JSON.' }; }
  if (!isObj(x) || x.app !== 'powerbi-learning-lab' || x.kind !== REPORT_KIND) return { ok: false, error: isObj(x) && x.lessons ? 'This is a progress backup, not a report. Restore it on the Progress page.' : 'This file is not a report from this lab.' };
  const report = x.version === REPORT_VERSION ? cleanReport(x.report) : null; return report ? { ok: true, report } : { ok: false, error: 'This report was saved by another version and cannot be opened.' };
}
/** Applies one saved choice of a daily session. */
export function applyPatch(r, p = {}) {
  const n = cleanReport(r) || emptyReport(); if (p.card) { const [i, v] = p.card; n.cards[i] = v; } if (p.chart) { const [i, c] = p.chart; n.charts[i] = { ...c }; }
  for (const k of ['target', 'detail', 'slicers', 'period', 'title', 'limit', 'rule', 'access', 'refresh']) if (p[k] !== undefined) n[k] = structuredClone(p[k]); if (p.reco) Object.assign(n.reco, p.reco); return n;
}
export const engineFilters = r => { const f = Object.fromEntries(Object.entries(r.filters).filter(([, v]) => v).map(([k, v]) => [k, [v]])); if (r.period !== 'all') f[r.period.length === 4 ? 'Calendar[Year]' : 'Calendar[YearMonth]'] = [+r.period]; return f; };
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const periodLabel = p => p === 'all' ? 'January 2024 to December 2025' : p.length === 4 ? `January to December ${p}` : `${MON[+p.slice(4) - 1]} ${p.slice(0, 4)}`;
export const ym = k => { const s = String(k); return MON[+s.slice(4) - 1].slice(0, 3) + ' ' + s.slice(2, 4); };

/* ---- independent totals: plain loops over the raw rows ---- */
const rowsOf = t => t.rows.map(r => Array.isArray(r) ? Object.fromEntries(t.columns.map((c, i) => [c, r[i]])) : r);
const cache = new WeakMap(), raw = def => { if (!cache.has(def)) cache.set(def, Object.fromEntries(['Production', 'Downtime', 'Line', 'Shift', 'Product', 'Reason', 'Target'].map(n => [n, rowsOf(def.tables[n])]))); return cache.get(def); };
/** Every total that the report can show, for the period and filters of the report. extra: {by, key} narrows to one bar. */
export function tally(def, r, extra) {
  const T = raw(def), name = (tb, id, col) => Object.fromEntries(T[tb].map(x => [x[id], x[col]])), L = name('Line', 'LineID', 'LineName'), S = name('Shift', 'ShiftID', 'ShiftName'), P = name('Product', 'ProductID', 'ProductName'), C = name('Product', 'ProductID', 'IdealCycleMin'), R = name('Reason', 'ReasonID', 'Reason');
  const f = { ...r.filters }; if (extra && extra.by !== 'Calendar[YearMonth]' && extra.by !== 'Reason[Reason]') f[extra.by] = f[extra.by] && f[extra.by] !== extra.key ? '\u0000' : extra.key; const month = extra?.by === 'Calendar[YearMonth]' ? String(extra.key) : '', why = extra?.by === 'Reason[Reason]' ? extra.key : '';
  const inTime = d => { const k = d.slice(0, 4) + d.slice(5, 7); return (r.period === 'all' || k.startsWith(r.period)) && (!month || k === month); }, line = x => !f['Line[LineName]'] || L[x.LineID] === f['Line[LineName]'], hit = x => line(x) && (!f['Shift[ShiftName]'] || S[x.ShiftID] === f['Shift[ShiftName]']) && (!f['Product[ProductName]'] || P[x.ProductID] === f['Product[ProductName]']);
  const o = { runs: 0, units: 0, good: 0, bad: 0, planned: 0, down: 0, ideal: 0, idealGood: 0, stops: 0, minutes: 0, target: 0, joined: 0, ids: new Set(), months: new Set(), first: '', last: '', list: { 'Production[ProducedUnits]': [], 'Production[DefectiveUnits]': [], 'Production[DowntimeMinutes]': [], 'Downtime[DurationMinutes]': [] } }, perRun = {};
  for (const e of T.Downtime) if (inTime(e.Date) && hit(e) && (!why || R[e.ReasonID] === why)) { o.stops++; o.minutes += e.DurationMinutes; o.list['Downtime[DurationMinutes]'].push(e.DurationMinutes); perRun[e.RunID] = (perRun[e.RunID] || 0) + 1; }
  for (const x of T.Production) if (inTime(x.Date) && hit(x)) { o.runs++; o.ids.add(x.RunID); o.months.add(x.Date.slice(0, 7)); if (!o.first || x.Date < o.first) o.first = x.Date; if (x.Date > o.last) o.last = x.Date; o.units += x.ProducedUnits; o.good += x.GoodUnits; o.bad += x.DefectiveUnits; o.planned += x.PlannedMinutes; o.down += x.DowntimeMinutes; o.ideal += x.ProducedUnits * C[x.ProductID]; o.idealGood += x.GoodUnits * C[x.ProductID]; o.joined += x.ProducedUnits * Math.max(1, perRun[x.RunID] || 0); for (const c of ['ProducedUnits', 'DefectiveUnits', 'DowntimeMinutes']) o.list[`Production[${c}]`].push(x[c]); }
  for (const t of T.Target) if (inTime(t.MonthStart) && line(t)) o.target += t.TargetGoodUnits; return o;
}
const div = (a, b) => b ? a / b : null, some = (n, v) => n ? v : null;
export function independentValue(def, r, v, extra) {
  const o = tally(def, r, extra), s = splitValue(v);
  if (s) { const a = o.list[s.col]; if (!a.length) return null; const t = a.reduce((x, y) => x + y, 0); return { SUM: t, AVERAGE: t / a.length, MAX: a.reduce((x, y) => Math.max(x, y)), MIN: a.reduce((x, y) => Math.min(x, y)), COUNT: a.length }[s.agg]; }
  return { 'Total Units': some(o.runs, o.units), 'Good Units': some(o.runs, o.good), 'Defective Units': some(o.runs, o.bad), 'Defect Rate': div(o.bad, o.units), 'Planned Minutes': some(o.runs, o.planned), 'Downtime Minutes': some(o.runs, o.down), 'Run Minutes': some(o.runs, o.planned - o.down), Availability: div(o.planned - o.down, o.planned), Performance: div(o.ideal, o.planned - o.down), OEE: div(o.idealGood, o.planned), Runs: some(o.runs, o.runs), Stops: some(o.stops, o.stops), 'Event Minutes': some(o.stops, o.minutes), 'Target Units': some(o.target, o.target), 'Variance %': o.target ? (o.good - o.target) / o.target : null }[v];
}
/** Observed minutes and the estimate that follows from them. The two are never added together. */
export function effect(def, r) {
  const rc = r.reco; if (!rc.reason) return null; const scope = { ...r, filters: rc.line ? { ...r.filters, 'Line[LineName]': rc.line } : r.filters }, all = tally(def, scope), why = tally(def, scope, { by: 'Reason[Reason]', key: rc.reason });
  const rate = div(all.good, all.planned - all.down) || 0, freed = why.minutes * rc.cut / 100; return { observed: why.minutes, stops: why.stops, share: div(why.minutes, all.minutes), rate, freed, units: freed * rate };
}
