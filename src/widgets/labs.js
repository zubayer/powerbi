// Core labs, used in lessons, tasks and the Practice area. All results come from the engines in src/engine.
import { h, clear, uid, dataTable, select, segmented, code, highlight, show, inline, copyBtn, card } from '../ui.js';
import { Model, evaluate, visual, makeContext, splitDefinition, DaxError, formatValue, visibleRows, SUPPORTED } from '../engine/dax.js';
import { OPS, JOINS, TYPES, TYPE_LABEL, runSteps, toM, profile, isErr } from '../engine/pq.js';
import { buildModel, pqTables, daxCells } from '../grade.js';
import * as C from '../charts.js';
export const simTag = (t = 'Browser practice engine, not Power BI') => h('span', { cls: 'sim', title: 'This runs a small teaching engine in your browser. Build the same thing in Power BI Desktop to verify it there.' }, t);
const colShort = c => c.replace(/.*\[|\]/g, '');
const errBox = e => h('div', { cls: 'fb err' }, h('strong', null, '! Formula error. '), h('span', null, e.message), e.hint ? h('p', { html: inline(e.hint) }) : null);
export const guard = f => { try { return f(); } catch (e) { if (e instanceof DaxError || e.name === 'DaxError' || /column|table|filter/i.test(e.message)) return errBox(e); throw e; } };

/* ---- slicers ---- */
export function slicerRow(model, cols, state, onChange) {
  return h('div', { cls: 'slicers', role: 'group', 'aria-label': 'Slicers' }, cols.map(c => { const { t, c: cn } = model.col(c), T = model.tables[t]; const vals = [...new Set(T.rows.slice(0, T.n).map(r => r[cn]))]; return select(cn, [['', 'All'], ...vals.map(v => [String(v), v === null ? '(Blank)' : v])], state[c] ? String(state[c][0]) : '', v => { if (v === '') delete state[c]; else state[c] = [vals.find(x => String(x) === v)]; onChange(); }); }));
}

/* ---- DAX lab ---- cfg: {model, start, by, slicers, format, extra} */
export function daxLab(el, cfg, ctx = {}) {
  const M = cfg.model, id = uid('dax'), state = {}, m0 = buildModel(M, cfg.extra); let src = ctx.value ?? cfg.start ?? '';
  const ta = h('textarea', { id, spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', rows: Math.max(3, src.split('\n').length + 1), value: src, onInput: () => { src = ta.value; ctx.onInput?.(src); }, onKeydown: e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); } } });
  const out = h('div', { cls: 'out', 'aria-live': 'polite' });
  const ins = t => { const s = ta.selectionStart, e = ta.selectionEnd; ta.value = ta.value.slice(0, s) + t + ta.value.slice(e); src = ta.value; ctx.onInput?.(src); ta.focus(); ta.selectionStart = ta.selectionEnd = s + t.length; };
  const qn = t => /^\w+$/.test(t) ? t : `'${t}'`;
  const fields = h('details', { cls: 'fields', open: innerWidth > 700 && Object.keys(M.tables).length < 6 }, h('summary', null, 'Fields and measures'), Object.entries(M.tables).map(([t, T]) => h('div', null, h('span', { cls: 'lbl' }, t), T.columns.map(c => h('button', { type: 'button', cls: 'chip', onClick: () => ins(`${qn(t)}[${c}]`) }, c)))), Object.keys({ ...(M.measures || {}), ...(cfg.extra || {}) }).length ? h('div', null, h('span', { cls: 'lbl' }, 'Measures'), Object.keys({ ...(M.measures || {}), ...(cfg.extra || {}) }).map(n => h('button', { type: 'button', cls: 'chip m', onClick: () => ins(`[${n}]`) }, `[${n}]`))) : null);
  function run() {
    clear(out); if (!src.trim()) { out.append(h('p', { cls: 'muted' }, 'Write a formula, then run it.')); return; }
    out.append(guard(() => { const { name, expr } = splitDefinition(src), by = cfg.by || [], v = visual(m0, { by, measures: [expr], filters: state, total: true }); const lab = name || 'Result';
      return h('div', null, by.length ? dataTable({ columns: [...by.map(colShort), lab], rows: [...v.rows.map(r => [...r.keys.map(k => k ?? '(Blank)'), r.values[0]]), ['Total', ...by.slice(1).map(() => ''), v.total[0]]], formats: { [lab]: cfg.format } }, { download: false, highlight: (r, i) => i === v.rows.length ? true : null }) : card(lab, formatValue(v.total[0], cfg.format))); }));
  }
  el.append(h('div', { cls: 'lab dax' }, h('div', { cls: 'lab-h' }, h('strong', null, cfg.title || 'DAX practice'), simTag()), cfg.showTables === false ? null : h('details', { cls: 'src' }, h('summary', null, 'See the data'), Object.entries(M.tables).map(([n, t]) => dataTable({ name: n, ...t }, { max: 12 }))), fields, cfg.slicers ? slicerRow(m0, cfg.slicers, state, run) : null, h('label', { for: id, cls: 'lbl' }, 'Your formula'), ta, h('div', { cls: 'row' }, h('button', { type: 'button', cls: 'btn', onClick: run }, 'Run'), h('span', { cls: 'muted small' }, 'Ctrl+Enter also runs it')), out));
  if (cfg.autorun !== false && src.trim()) run(); return { get: () => src, set: v => { src = ta.value = v; ta.rows = Math.max(3, v.split('\n').length + 1); run(); }, run };
}

/* ---- Power Query lab ---- cfg: {source, queries, ops, sourceExpr, refresh:{label,table}} */
const colNames = q => (q?.columns || []).map(c => typeof c === 'string' ? c : c.name);
export function pqLab(el, cfg, ctx = {}) {
  let steps = (ctx.value || cfg.start || []).map(s => ({ op: s.op, params: { ...s.params } })), sel = steps.length, undo = [], op = '', refreshed = false;
  const base = pqTables(cfg), box = h('div', { cls: 'lab pq' }); el.append(box); const allowed = cfg.ops || Object.keys(OPS);
  const src = () => refreshed && cfg.refresh ? pqTables({ source: cfg.refresh.table }).source : base.source;
  const commit = f => { undo.push(JSON.stringify(steps)); f(); ctx.onInput?.(steps); draw(); };
  let params = {}, formErr = '';
  function draw() {
    clear(box); const st = runSteps(src(), steps, base.env); sel = Math.min(sel, steps.length); const view = st[Math.min(sel, st.length - 1)], broken = sel >= st.length || view.error; const t = broken ? null : view.table, last = [...st].reverse().find(s => s.table).table;
    const cur = st[steps.length]?.table || last;
    box.append(h('div', { cls: 'lab-h' }, h('strong', null, cfg.title || 'Transformation lab'), simTag('Browser transformation engine, not Power Query')));
    if (cfg.queries?.length) box.append(h('details', { cls: 'src' }, h('summary', null, `Other queries: ${cfg.queries.map(q => q.name).join(', ')}`), cfg.queries.map(q => dataTable(q))));
    if (cfg.refresh) box.append(h('div', { cls: 'row' }, h('button', { type: 'button', cls: 'btn', onClick: () => { refreshed = !refreshed; draw(); } }, refreshed ? 'Go back to the original file' : cfg.refresh.label), refreshed ? h('span', { cls: 'muted' }, 'Refreshed. The same steps ran again on the new source.') : null));
    const left = h('div', { cls: 'pq-main' });
    const audit = h('p', { cls: 'audit' }, h('strong', null, 'Row audit: '), `source ${src().rows.length}`, st.slice(1).map((s, i) => s.error ? h('span', { cls: 'bad' }, ` → step ${i + 1} fails`) : s.table.rows.length !== st[i].table.rows.length ? ` → ${s.table.rows.length} after ${OPS[steps[i].op].name()}` : ''), ` → current ${cur.rows.length}`); left.append(audit);
    if (broken) left.append(h('div', { cls: 'fb err' }, h('strong', null, '! Step error. '), st.at(-1).error, h('p', null, 'Every later step waits for this one. Fix or delete it.')));
    else {
      const pr = profile(t), rows = t.rows.slice(0, 14);
      left.append(h('div', { cls: 'tablewrap', tabindex: 0, role: 'region', 'aria-label': 'Preview' }, h('table', { cls: 'data pqt' }, h('thead', null, h('tr', null, t.columns.map(c => h('th', { scope: 'col' }, h('span', { cls: 'ty' }, { text: 'ABC', whole: '123', decimal: '1.2', date: 'Date', any: 'ABC123' }[c.type]), ' ', c.name))), h('tr', { cls: 'prof' }, pr.map(p => h('td', null, h('div', { cls: 'q', title: 'Column quality' }, h('i', { cls: 'v', style: { width: p.valid * 100 + '%' } }), h('i', { cls: 'e', style: { width: p.error * 100 + '%' } }), h('i', { cls: 'n', style: { width: p.empty * 100 + '%' } })), h('span', null, p.errors ? `${p.errors} error, ` : '', p.empties ? `${p.empties} empty, ` : '', `${p.distinct} distinct, ${p.unique} unique`))))), h('tbody', null, rows.map(r => h('tr', null, r.map((v, j) => h('td', { cls: typeof v === 'number' ? 'n' : null }, isErr(v) ? h('span', { cls: 'cellerr', title: v.error }, 'Error') : v === null ? h('span', { cls: 'blank' }, 'null') : typeof v === 'string' && v !== v.trim() ? h('span', { cls: 'ws' }, v.replace(/^ +| +$/g, x => '·'.repeat(x.length))) : String(v)))))))));
      left.append(h('p', { cls: 'muted small' }, `${t.rows.length} rows, ${t.columns.length} columns.`, t.rows.length > 14 ? ' Preview shows the first 14.' : '', ' A dot (·) marks a leading or trailing space.'));
      const ex = t.rows.flat().find(isErr); if (ex) left.append(h('p', { cls: 'small' }, h('strong', null, 'First error: '), ex.error));
    }
    const right = h('div', { cls: 'pq-side' }, h('div', { cls: 'lbl' }, 'Applied steps'), h('ol', { cls: 'steps' }, h('li', { cls: sel === 0 ? 'cur' : '' }, h('button', { type: 'button', cls: 'link', onClick: () => { sel = 0; draw(); } }, 'Source')), steps.map((s, i) => h('li', { cls: (sel === i + 1 ? 'cur ' : '') + (st[i + 1]?.error || i + 1 >= st.length ? 'broken' : '') }, h('button', { type: 'button', cls: 'link', onClick: () => { sel = i + 1; draw(); } }, OPS[s.op].name(), h('span', { cls: 'muted small' }, ' ' + (s.params.column || (s.params.columns || []).join(', ') || s.params.query || ''))), h('button', { type: 'button', cls: 'x', 'aria-label': `Delete step ${OPS[s.op].name()}`, onClick: () => commit(() => { steps.splice(i, 1); sel = steps.length; }) }, '×')))),
      h('div', { cls: 'row' }, h('button', { type: 'button', cls: 'btn small', disabled: !undo.length, onClick: () => { steps = JSON.parse(undo.pop()); sel = steps.length; ctx.onInput?.(steps); draw(); } }, 'Undo'), h('button', { type: 'button', cls: 'btn small', disabled: !steps.length, onClick: () => commit(() => { steps = []; sel = 0; }) }, 'Reset')));
    const names = cur.columns.map(c => c.name), P = op ? OPS[op].params : []; const form = h('div', { cls: 'addstep' }, select('Add a step', [['', 'Choose a transformation'], ...allowed.map(k => [k, OPS[k].label])], op, v => { op = v; params = { columns: [] }; if (v) { const d = OPS[v].params; if (d.includes('column')) params.column = names[0]; if (d.includes('type')) params.type = 'whole'; if (d.includes('operator')) params.operator = 'equals'; if (d.includes('agg')) params.agg = 'sum'; if (d.includes('kind')) params.kind = 'leftouter'; if (d.includes('valueColumn')) params.valueColumn = names[1] || names[0]; if (d.includes('query')) { params.query = cfg.queries?.[0]?.name; params.rightColumn = colNames(cfg.queries?.[0])[0]; } } formErr = ''; draw(); }));
    if (op) {
      form.append(h('p', { cls: 'muted small' }, 'In Desktop: ', OPS[op].where));
      for (const p of P) { const set = v => { params[p] = v; };
        if (p === 'column') form.append(select('Column', names, params.column, set)); else if (p === 'columns') form.append(h('fieldset', { cls: 'checks' }, h('legend', null, op === 'unpivot' ? 'Columns to keep' : 'Columns'), names.map(n => h('label', null, h('input', { type: 'checkbox', checked: params.columns.includes(n), onChange: e => { params.columns = e.target.checked ? [...params.columns, n] : params.columns.filter(x => x !== n); } }), ' ', n))));
        else if (p === 'type') form.append(select('New type', Object.entries(TYPE_LABEL).filter(([k]) => k !== 'any'), params.type, set)); else if (p === 'operator') form.append(select('Condition', ['equals', 'does not equal', 'is greater than', 'is less than', 'is not null', 'is null'], params.operator, v => { params.operator = v; draw(); }));
        else if (p === 'value' && params.operator?.includes('null')) continue; else if (p === 'agg') form.append(select(op === 'pivot' ? 'Aggregate' : 'Operation', op === 'pivot' ? [['sum', 'Sum'], ['count', 'Count'], ['none', "Don't aggregate"]] : [['sum', 'Sum'], ['count', 'Count rows'], ['max', 'Max'], ['min', 'Min']], params.agg, v => { params.agg = v; draw(); }));
        else if (p === 'valueColumn') { if (!(op === 'group' && params.agg === 'count')) form.append(select('Values column', names, params.valueColumn, set)); } else if (p === 'query') form.append(select('Other query', (cfg.queries || []).map(q => q.name), params.query, v => { params.query = v; if (op === 'merge') params.rightColumn = colNames(cfg.queries.find(q => q.name === v))[0]; draw(); })); else if (p === 'rightColumn') form.append(select('Key in the other query', colNames(cfg.queries.find(q => q.name === params.query)), params.rightColumn, set)); else if (p === 'kind') form.append(select('Join kind', Object.entries(JOINS).map(([k, j]) => [k, j.label]), params.kind, set));
        else { const id = uid('p'); form.append(h('div', { cls: 'field' }, h('label', { for: id }, { find: 'Value to find', with: 'Replace with (type null for blank)', value: 'Value', newName: 'New name' }[p]), h('input', { id, type: 'text', value: params[p] || '', onInput: e => set(e.target.value) }))); } }
      form.append(h('button', { type: 'button', cls: 'btn primary', onClick: () => { const s = { op, params: { ...params, columns: params.columns?.length ? [...params.columns] : undefined } }; if (!s.params.columns) delete s.params.columns; try { OPS[op].run(cur, s.params, base.env); } catch (e) { formErr = e.message; draw(); return; } commit(() => { steps.push(s); sel = steps.length; op = ''; formErr = ''; }); } }, 'Add step'), formErr ? h('p', { cls: 'fb err', role: 'alert' }, formErr) : '');
    }
    right.append(form); box.append(h('div', { cls: 'pq-grid' }, left, right), h('details', { cls: 'src' }, h('summary', null, 'Generated M code'), code(toM(steps, cfg.sourceExpr), 'm')));
  }
  draw(); return { get: () => steps, set: v => { steps = v.map(s => ({ op: s.op, params: { ...s.params } })); sel = steps.length; draw(); } };
}

/* ---- Relationship lab ---- cfg: {model:{tables, measures}, start, probe:{by, measure, label, format}, allowBoth} */
export function modelLab(el, cfg, ctx = {}) {
  let rels = (ctx.value || cfg.start || []).map(r => ({ ...r })); const T = cfg.model.tables, box = h('div', { cls: 'lab model' }); el.append(box); const cols = Object.entries(T).flatMap(([t, x]) => x.columns.map(c => `${t}[${c}]`)); let from = cfg.from || cols[0], to = cfg.to || cols.find(c => !c.startsWith(from.split('[')[0] + '[')), msg = '';
  const V = c => { const m = /^(.*)\[(.*)\]$/.exec(c); const x = T[m[1]], j = x.columns.indexOf(m[2]); return x.rows.map(r => Array.isArray(r) ? r[j] : r[m[2]]); };
  const diag = (a, b) => { const x = V(a), y = V(b), sy = new Set(y), sx = new Set(x); return { ua: sx.size === x.length, ub: sy.size === y.length, un: x.filter(v => !sy.has(v)).length, unb: y.filter(v => !sx.has(v)).length, nb: y.filter(v => v === null).length }; };
  function draw() {
    clear(box); box.append(h('div', { cls: 'lab-h' }, h('strong', null, cfg.title || 'Relationship lab'), simTag()));
    box.append(h('div', { cls: 'cards' }, Object.entries(T).map(([n, t]) => h('div', { cls: 'tcard' }, h('strong', null, n), h('span', { cls: 'muted small' }, ` ${t.rows.length} rows`), h('ul', null, t.columns.map(c => { const v = V(`${n}[${c}]`), d = new Set(v).size, key = d === v.length, used = rels.some(r => r.from === `${n}[${c}]` || r.to === `${n}[${c}]`); return h('li', { cls: used ? 'used' : '' }, h('span', null, c), h('span', { cls: 'muted small' }, key ? 'unique' : `${d} distinct`)); })))), h('details', { cls: 'src wide' }, h('summary', null, 'See the rows'), Object.entries(T).map(([n, t]) => dataTable({ name: n, ...t }, { max: 10 })))));
    const d = diag(from, to), same = from.split('[')[0] === to.split('[')[0];
    box.append(h('div', { cls: 'relform' }, select('Many side (repeated key)', cols, from, v => { from = v; draw(); }), h('span', { cls: 'arrow', 'aria-hidden': 'true' }, '* → 1'), select('One side (unique key)', cols, to, v => { to = v; draw(); }), h('button', { type: 'button', cls: 'btn primary', disabled: same, onClick: () => { if (rels.some(r => r.from.split('[')[0] === from.split('[')[0] && r.to.split('[')[0] === to.split('[')[0])) { msg = 'These tables are already related. Only one relationship between two tables can be active.'; } else { rels.push({ from, to }); msg = ''; } ctx.onInput?.(rels); draw(); } }, 'Create relationship')));
    box.append(h('p', { cls: 'small' }, same ? 'Choose columns from two different tables.' : [h('strong', null, 'Key check: '), `${to} is ${d.ub ? 'unique' : 'NOT unique'}. `, d.ub ? (d.ua ? 'Both sides are unique, so this would be one-to-one. ' : 'Cardinality: many-to-one. ') : (d.ua ? 'The sides look swapped. ' : 'Cardinality: many-to-many. Totals can mislead. '), `${d.un} of ${V(from).length} rows on the many side have no match. ${d.unb} of ${V(to).length} on the one side are unused.`]));
    if (msg) box.append(h('p', { cls: 'fb bad' }, msg));
    box.append(h('div', { cls: 'rels' }, h('span', { cls: 'lbl' }, 'Relationships'), rels.length ? h('ul', null, rels.map((r, i) => h('li', null, h('code', null, r.from), ` ${diag(r.from, r.to).ub ? '* → 1' : '* → *'} `, h('code', null, r.to), cfg.allowBoth ? h('label', null, ' ', h('input', { type: 'checkbox', checked: !!r.both, onChange: e => { r.both = e.target.checked; ctx.onInput?.(rels); draw(); } }), ' filter both ways') : null, h('button', { type: 'button', cls: 'x', 'aria-label': `Delete relationship ${r.from} to ${r.to}`, onClick: () => { rels.splice(i, 1); ctx.onInput?.(rels); draw(); } }, '×')))) : h('p', { cls: 'muted' }, 'None yet.')));
    for (const p of [].concat(cfg.probe || [])) box.append(guard(() => { const m = new Model({ ...cfg.model, relationships: rels }); const v = visual(m, { by: [p.by], measures: [].concat(p.measure), total: true }); const L = [].concat(p.label); return dataTable({ columns: [colShort(p.by), ...L], rows: [...v.rows.map(r => [r.keys[0] ?? '(Blank)', ...r.values]), ['Total', ...v.total]], formats: Object.fromEntries(L.map(l => [l, p.format])) }, { caption: p.title || 'What the report shows now', download: false, highlight: (r, i) => i === v.rows.length ? true : null }); }));
  }
  draw(); return { get: () => rels.map(({ from, to }) => ({ from, to })), set: v => { rels = v.map(r => ({ ...r })); draw(); } };
}

/* ---- Visual builder ---- cfg: {model, axes, values:[measure], formats, slicers, types} */
export const VISUALS = { card: 'Card', table: 'Table', bar: 'Bar chart', column: 'Column chart', line: 'Line chart', pie: 'Pie chart' };
export function drawVisual(M, v, filters, formats = {}, opt = {}) {
  if (!v.type || !v.value) return h('p', { cls: 'muted' }, 'Choose a visual type and a value to see the result.');
  return guard(() => { const fmt = formats[v.value], name = v.value; if (v.type === 'card') return h('div', { cls: 'cards' }, card(name, formatValue(visual(M, { measures: [v.value], filters, total: true }).total[0], fmt))); if (!v.axis) return h('p', { cls: 'muted' }, 'Add a category field.');
    const r = visual(M, { by: [v.axis], measures: [v.value], filters, total: true }), lab = r.rows.map(x => x.keys[0] ?? '(Blank)'), val = r.rows.map(x => x.values[0]), title = opt.title || `${name} by ${colShort(v.axis)}`;
    if (v.type === 'table') return dataTable({ columns: [colShort(v.axis), name], rows: [...r.rows.map(x => [x.keys[0] ?? '(Blank)', x.values[0]]), ['Total', r.total[0]]], formats: { [name]: fmt } }, { caption: title, download: false, highlight: (_, i) => i === lab.length ? true : null });
    if (v.type === 'bar') return C.bars({ title, data: lab.map((l, i) => ({ label: l, value: val[i] })).sort((a, b) => b.value - a.value), fmt, valueName: name }); if (v.type === 'column') return C.columns({ title, labels: lab, series: [{ name, values: val }], fmt }); if (v.type === 'line') return C.lines({ title, labels: lab.map(String), series: [{ name, values: val }], fmt });
    return pie(title, lab, val, fmt); });
}
function pie(title, lab, val, fmt) { const tot = val.reduce((a, b) => a + b, 0); let a0 = -Math.PI / 2; const s = h('svg', { viewBox: '0 0 560 220', role: 'img', 'aria-label': title }); lab.forEach((l, i) => { const a1 = a0 + val[i] / tot * Math.PI * 2, big = a1 - a0 > Math.PI ? 1 : 0; s.append(h('path', { d: `M130 110L${130 + 90 * Math.cos(a0)} ${110 + 90 * Math.sin(a0)}A90 90 0 ${big} 1 ${130 + 90 * Math.cos(a1 - 1e-4)} ${110 + 90 * Math.sin(a1 - 1e-4)}Z`, cls: `mark s${i % 3 + 1} pie`, 'fill-opacity': 1 - Math.floor(i / 3) * 0.35 }), h('text', { x: 260, y: 30 + i * 24, cls: 'lab' }, `${l}: ${formatValue(val[i] / tot, '0.0%')}`)); a0 = a1; }); return h('figure', { cls: 'chart' }, h('figcaption', null, h('strong', null, title)), s); }
export function visualBuilder(el, cfg, ctx = {}) {
  const M = buildModel(cfg.model), v = { ...(ctx.value || cfg.start || {}) }, f = {}, out = h('div', { cls: 'canvas' }), types = cfg.types || Object.keys(VISUALS); const upd = () => { ctx.onInput?.({ ...v }); clear(out).append(drawVisual(M, v, f, cfg.formats)); };
  const wells = h('div', { cls: 'wells' }); const draw = () => { clear(wells).append(segmented('Visual type', types.map(t => [t, VISUALS[t]]), v.type, x => { v.type = x; upd(); }), select('Category (X-axis or Y-axis)', [['', 'None'], ...cfg.axes.map(a => [a, a])], v.axis || '', x => { v.axis = x || undefined; upd(); }), select('Value', [['', 'None'], ...cfg.values.map(a => [a, a])], v.value || '', x => { v.value = x || undefined; upd(); })); };
  el.append(h('div', { cls: 'lab vis' }, h('div', { cls: 'lab-h' }, h('strong', null, cfg.title || 'Build a visual'), simTag()), cfg.slicers ? slicerRow(M, cfg.slicers, f, upd) : null, h('div', { cls: 'vis-grid' }, out, wells))); draw(); upd(); return { get: () => ({ ...v }), set: x => { Object.keys(v).forEach(k => delete v[k]); Object.assign(v, x); draw(); upd(); } };
}

/* ---- Row picker ---- */
export function rowPicker(el, cfg, ctx = {}) { const s = new Set(ctx.value || []), box = h('div'); el.append(box); const draw = () => clear(box).append(dataTable(cfg.table, { selected: s, download: false, onRow: (i, on) => { on ? s.add(i) : s.delete(i); ctx.onInput?.([...s]); box.querySelectorAll('tbody tr').forEach((r, k) => r.classList.toggle('sel', s.has(k))); } })); draw(); return { get: () => [...s], set: v => { s.clear(); v.forEach(i => s.add(i)); draw(); } }; }
