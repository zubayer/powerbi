// Transformation engine: a limited, real implementation of common Power Query steps.
// Each step is a pure function of the previous table, and each step can describe itself as M code.
// The M text is generated for learning and for pasting into Desktop. This file does not run M.

export const isErr = v => v !== null && typeof v === 'object' && 'error' in v;
const err = m => ({ error: m });
const NUMRE = /^-?\d{1,3}(,\d{3})*(\.\d+)?$|^-?\d+(\.\d+)?$/;
const ISO = /^(\d{4})-(\d\d)-(\d\d)$/;
export const TYPES = { text: 'type text', whole: 'Int64.Type', decimal: 'type number', date: 'type date', any: 'type any' };
export const TYPE_LABEL = { text: 'Text', whole: 'Whole number', decimal: 'Decimal number', date: 'Date', any: 'Any (not set)' };

export function makeTable(columns, rows, type = 'text') {
  return { columns: columns.map(c => typeof c === 'string' ? { name: c, type } : { ...c }), rows: rows.map(r => r.map(v => v === '' || v === undefined ? null : v)) };
}
export const col = (t, name) => { const i = t.columns.findIndex(c => c.name === name); if (i < 0) throw new Error(`The column '${name}' of the table wasn't found.`); return i; };
export function convert(v, type) {
  if (v === null || isErr(v)) return v;
  if (type === 'text') return String(v);
  if (type === 'whole' || type === 'decimal') { if (typeof v === 'number') return type === 'whole' ? Math.round(v) : v; const s = String(v).trim(); if (!NUMRE.test(s)) return err(`We couldn't convert "${v}" to Number.`); const n = parseFloat(s.replace(/,/g, '')); return type === 'whole' ? Math.round(n) : n; }
  if (type === 'date') { const m = ISO.exec(String(v).trim()); if (!m || +m[2] > 12 || +m[2] < 1 || +m[3] < 1 || +m[3] > new Date(Date.UTC(+m[1], +m[2], 0)).getUTCDate()) return err(`We couldn't parse "${v}" as a Date.`); return m[0]; }
  return v;
}
const key = v => v === null ? '\u0000' : isErr(v) ? 'E' : typeof v + ':' + v;
const q = s => '"' + String(s).replace(/"/g, '""') + '"';
const list = a => '{' + a.map(q).join(', ') + '}';
const mval = v => v === null ? 'null' : typeof v === 'number' ? String(v) : q(v);
const map1 = (t, name, f) => { const i = col(t, name); return { columns: t.columns.map(c => ({ ...c })), rows: t.rows.map(r => r.map((v, j) => j === i ? f(v) : v)) }; };
const field = c => /^[A-Za-z_]\w*$/.test(c) ? `[${c}]` : `[#"${c}"]`;
const need = (v, m) => { if (v === undefined || v === '' || (Array.isArray(v) && !v.length)) throw new Error(m); return v; };

/** op: {label, tab (where it lives in Desktop), params, run(t,p,env), m(prev,p), name(p)} */
export const OPS = {
  type: { label: 'Change type', where: 'Home > Data type, or the type icon in the column header', params: ['column', 'type'], name: () => 'Changed Type',
    run: (t, p) => { const r = map1(t, need(p.column, 'Choose a column.'), v => convert(v, p.type)); r.columns[col(t, p.column)].type = p.type; return r; }, m: (s, p) => `Table.TransformColumnTypes(${s}, {{${q(p.column)}, ${TYPES[p.type]}}})` },
  trim: { label: 'Trim spaces', where: 'Transform > Format > Trim', params: ['column'], name: () => 'Trimmed Text', run: (t, p) => map1(t, need(p.column, 'Choose a column.'), v => typeof v === 'string' ? v.trim() : v), m: (s, p) => `Table.TransformColumns(${s}, {{${q(p.column)}, Text.Trim, type text}})` },
  upper: { label: 'UPPERCASE', where: 'Transform > Format > UPPERCASE', params: ['column'], name: () => 'Uppercased Text', run: (t, p) => map1(t, need(p.column, 'Choose a column.'), v => typeof v === 'string' ? v.toUpperCase() : v), m: (s, p) => `Table.TransformColumns(${s}, {{${q(p.column)}, Text.Upper, type text}})` },
  replace: { label: 'Replace values', where: 'Transform > Replace Values', params: ['column', 'find', 'with'], name: () => 'Replaced Value',
    run: (t, p) => { const num = ['whole', 'decimal'].includes(t.columns[col(t, need(p.column, 'Choose a column.'))].type); const cv = s => s === 'null' ? null : num ? +s : s; return map1(t, p.column, v => v === cv(p.find ?? '') ? cv(p.with ?? '') : v); },
    m: (s, p) => `Table.ReplaceValue(${s}, ${p.find === 'null' ? 'null' : NUMRE.test(p.find) ? p.find : q(p.find ?? '')}, ${p.with === 'null' ? 'null' : NUMRE.test(p.with) ? p.with : q(p.with ?? '')}, Replacer.ReplaceValue, {${q(p.column)}})` },
  replaceErrors: { label: 'Replace errors', where: 'Transform > Replace Values > Replace Errors', params: ['column', 'with'], name: () => 'Replaced Errors', run: (t, p) => map1(t, need(p.column, 'Choose a column.'), v => isErr(v) ? (p.with === 'null' || p.with === '' || p.with == null ? null : +p.with) : v), m: (s, p) => `Table.ReplaceErrorValues(${s}, {{${q(p.column)}, ${p.with === '' || p.with == null ? 'null' : p.with}}})` },
  removeErrors: { label: 'Remove rows with errors', where: 'Home > Remove Rows > Remove Errors', params: ['column'], name: () => 'Removed Errors', run: (t, p) => { const i = col(t, need(p.column, 'Choose a column.')); return { ...t, rows: t.rows.filter(r => !isErr(r[i])) }; }, m: (s, p) => `Table.RemoveRowsWithErrors(${s}, {${q(p.column)}})` },
  removeBlank: { label: 'Remove blank rows', where: 'Home > Remove Rows > Remove Blank Rows', params: [], name: () => 'Removed Blank Rows', run: t => ({ ...t, rows: t.rows.filter(r => r.some(v => v !== null && v !== '')) }), m: s => `Table.SelectRows(${s}, each not List.IsEmpty(List.RemoveMatchingItems(Record.FieldValues(_), {"", null})))` },
  distinct: { label: 'Remove duplicates', where: 'Home > Remove Rows > Remove Duplicates', params: ['columns'], name: () => 'Removed Duplicates', run: (t, p) => { const ix = need(p.columns, 'Choose at least one column.').map(c => col(t, c)), seen = new Set(); return { ...t, rows: t.rows.filter(r => { const k = ix.map(i => key(r[i])).join('\u0001'); if (seen.has(k)) return false; seen.add(k); return true; }) }; }, m: (s, p) => `Table.Distinct(${s}, ${list(p.columns)})` },
  filter: { label: 'Filter rows', where: 'The filter arrow in the column header', params: ['column', 'operator', 'value'], name: () => 'Filtered Rows',
    run: (t, p) => { const i = col(t, need(p.column, 'Choose a column.')), num = ['whole', 'decimal'].includes(t.columns[i].type), x = p.value === 'null' || p.operator.includes('null') ? null : num ? +p.value : p.value ?? ''; const f = { 'equals': v => v === x, 'does not equal': v => v !== x, 'is greater than': v => v !== null && v > x, 'is less than': v => v !== null && v < x, 'is not null': v => v !== null, 'is null': v => v === null }[p.operator]; return { ...t, rows: t.rows.map(r => r.slice()).filter(r => { if (isErr(r[i])) throw new Error('The filter reached an error value. Fix or remove errors before filtering this column.'); return f(r[i]); }) }; },
    m: (s, p) => `Table.SelectRows(${s}, each ${field(p.column)} ${{ 'equals': '=', 'does not equal': '<>', 'is greater than': '>', 'is less than': '<', 'is not null': '<> null', 'is null': '= null' }[p.operator]}${p.operator.includes('null') ? '' : ' ' + (p.value === 'null' ? 'null' : NUMRE.test(p.value) ? p.value : q(p.value ?? ''))})` },
  remove: { label: 'Remove columns', where: 'Home > Remove Columns', params: ['columns'], name: () => 'Removed Columns', run: (t, p) => { const ix = new Set(need(p.columns, 'Choose at least one column.').map(c => col(t, c))); return { columns: t.columns.filter((_, i) => !ix.has(i)), rows: t.rows.map(r => r.filter((_, i) => !ix.has(i))) }; }, m: (s, p) => `Table.RemoveColumns(${s}, ${list(p.columns)})` },
  rename: { label: 'Rename column', where: 'Double-click the column header', params: ['column', 'newName'], name: () => 'Renamed Columns', run: (t, p) => { const i = col(t, need(p.column, 'Choose a column.')); need(p.newName, 'Type the new name.'); if (t.columns.some((c, j) => j !== i && c.name === p.newName)) throw new Error(`The field '${p.newName}' already exists.`); return { rows: t.rows, columns: t.columns.map((c, j) => j === i ? { ...c, name: p.newName } : c) }; }, m: (s, p) => `Table.RenameColumns(${s}, {{${q(p.column)}, ${q(p.newName)}}})` },
  fillDown: { label: 'Fill down', where: 'Transform > Fill > Down', params: ['column'], name: () => 'Filled Down', run: (t, p) => { const i = col(t, need(p.column, 'Choose a column.')); let last = null; return { ...t, rows: t.rows.map(r => { const o = r.slice(); if (o[i] === null) o[i] = last; else last = o[i]; return o; }) }; }, m: (s, p) => `Table.FillDown(${s}, {${q(p.column)}})` },
  unpivot: { label: 'Unpivot other columns', where: 'Transform > Unpivot Columns > Unpivot Other Columns', params: ['columns'], name: () => 'Unpivoted Other Columns', run: (t, p) => { const ix = need(p.columns, 'Choose the columns that stay as they are.').map(c => col(t, c)), other = t.columns.map((_, i) => i).filter(i => !ix.includes(i)); const rows = []; for (const r of t.rows) for (const j of other) if (r[j] !== null) rows.push([...ix.map(i => r[i]), t.columns[j].name, r[j]]); return { columns: [...ix.map(i => t.columns[i]), { name: 'Attribute', type: 'text' }, { name: 'Value', type: other.every(j => t.columns[j].type === t.columns[other[0]].type) ? t.columns[other[0]]?.type || 'any' : 'any' }], rows }; }, m: (s, p) => `Table.UnpivotOtherColumns(${s}, ${list(p.columns)}, "Attribute", "Value")` },
  pivot: { label: 'Pivot column', where: 'Transform > Pivot Column', params: ['column', 'valueColumn', 'agg'], name: () => 'Pivoted Column', run: (t, p) => { const a = col(t, need(p.column, 'Choose the column that holds the new headers.')), v = col(t, need(p.valueColumn, 'Choose the values column.')); if (a === v) throw new Error('Choose two different columns.'); const rest = t.columns.map((_, i) => i).filter(i => i !== a && i !== v), heads = [...new Set(t.rows.map(r => r[a]))], g = new Map(); for (const r of t.rows) { const k = rest.map(i => key(r[i])).join('\u0001'); if (!g.has(k)) g.set(k, { r: rest.map(i => r[i]), c: {} }); const c = g.get(k).c; (c[r[a]] = c[r[a]] || []).push(r[v]); } const agg = x => !x ? null : p.agg === 'count' ? x.length : p.agg === 'none' ? (x.length > 1 ? err('There were too many elements in the enumeration to complete the operation.') : x[0]) : x.reduce((m, n) => m + (n ?? 0), 0); return { columns: [...rest.map(i => t.columns[i]), ...heads.map(h => ({ name: String(h), type: p.agg === 'count' ? 'whole' : t.columns[v].type }))], rows: [...g.values()].map(o => [...o.r, ...heads.map(h => agg(o.c[h]))]) }; }, m: (s, p) => `Table.Pivot(${s}, List.Distinct(${s}${field(p.column)}), ${q(p.column)}, ${q(p.valueColumn)}${p.agg === 'none' ? '' : p.agg === 'count' ? ', List.Count' : ', List.Sum'})` },
  group: { label: 'Group by', where: 'Home > Group By', params: ['columns', 'agg', 'valueColumn', 'newName'], name: () => 'Grouped Rows', run: (t, p) => { const ix = need(p.columns, 'Choose at least one grouping column.').map(c => col(t, c)), v = p.agg === 'count' ? -1 : col(t, need(p.valueColumn, 'Choose the column to aggregate.')), g = new Map(); for (const r of t.rows) { const k = ix.map(i => key(r[i])).join('\u0001'); if (!g.has(k)) g.set(k, { r: ix.map(i => r[i]), a: [] }); g.get(k).a.push(v < 0 ? 1 : r[v]); } const f = a => { const n = a.filter(x => x !== null); if (p.agg === 'count') return a.length; if (!n.length) return null; return p.agg === 'max' ? n.reduce((x, y) => x > y ? x : y) : p.agg === 'min' ? n.reduce((x, y) => x < y ? x : y) : n.reduce((x, y) => x + y, 0); }; return { columns: [...ix.map(i => t.columns[i]), { name: p.newName || 'Count', type: p.agg === 'count' ? 'whole' : t.columns[v].type }], rows: [...g.values()].map(o => [...o.r, f(o.a)]) }; }, m: (s, p) => `Table.Group(${s}, ${list(p.columns)}, {{${q(p.newName || 'Count')}, each ${p.agg === 'count' ? 'Table.RowCount(_), Int64.Type' : `List.${{ sum: 'Sum', max: 'Max', min: 'Min' }[p.agg]}(${field(p.valueColumn)}), type nullable number`}}})` },
  append: { label: 'Append another query', where: 'Home > Append Queries', params: ['query'], name: () => 'Appended Query', run: (t, p, env) => { const o = env.queries[need(p.query, 'Choose a query to append.')]; const names = [...t.columns.map(c => c.name), ...o.columns.map(c => c.name).filter(n => !t.columns.some(c => c.name === n))]; const pull = x => x.rows.map(r => names.map(n => { const i = x.columns.findIndex(c => c.name === n); return i < 0 ? null : r[i]; })); return { columns: names.map(n => t.columns.find(c => c.name === n) || o.columns.find(c => c.name === n)), rows: [...pull(t), ...pull(o)] }; }, m: (s, p) => `Table.Combine({${s}, ${/^\w+$/.test(p.query) ? p.query : '#"' + p.query + '"'}})` },
  merge: { label: 'Merge with another query', where: 'Home > Merge Queries', params: ['query', 'column', 'rightColumn', 'kind'], name: () => 'Merged Queries', run: (t, p, env) => mergeTables(t, env.queries[need(p.query, 'Choose a query to merge.')], need(p.column, 'Choose the key in the current table.'), need(p.rightColumn, 'Choose the key in the other table.'), p.kind, p.query), m: (s, p) => `Table.ExpandTableColumn(Table.NestedJoin(${s}, {${q(p.column)}}, ${p.query}, {${q(p.rightColumn)}}, "${p.query}", ${JOINS[p.kind].m}), "${p.query}", /* columns to expand */)` },
};
export const JOINS = {
  leftouter: { label: 'Left outer (all from first, matching from second)', m: 'JoinKind.LeftOuter' }, rightouter: { label: 'Right outer (all from second, matching from first)', m: 'JoinKind.RightOuter' },
  fullouter: { label: 'Full outer (all rows from both)', m: 'JoinKind.FullOuter' }, inner: { label: 'Inner (only matching rows)', m: 'JoinKind.Inner' },
  leftanti: { label: 'Left anti (rows only in first)', m: 'JoinKind.LeftAnti' }, rightanti: { label: 'Right anti (rows only in second)', m: 'JoinKind.RightAnti' },
};
export function mergeTables(L, R, lk, rk, kind, prefix = 'Right') {
  const li = col(L, lk), ri = col(R, rk), idx = new Map(); R.rows.forEach((r, i) => { const k = key(r[ri]); idx.has(k) ? idx.get(k).push(i) : idx.set(k, [i]); });
  const used = new Set(), out = [], nl = L.columns.map(() => null), nr = R.columns.map(() => null);
  for (const l of L.rows) { const m = idx.get(key(l[li])) || []; m.forEach(i => used.add(i)); if (m.length) { if (!kind.endsWith('anti')) m.forEach(i => out.push([...l, ...R.rows[i]])); } else if (['leftouter', 'fullouter', 'leftanti'].includes(kind)) out.push([...l, ...nr]); }
  if (['rightouter', 'fullouter', 'rightanti'].includes(kind)) R.rows.forEach((r, i) => { if (!used.has(i)) out.push([...nl, ...r]); });
  const names = L.columns.map(c => c.name);
  return { columns: [...L.columns, ...R.columns.map(c => ({ ...c, name: names.includes(c.name) ? `${prefix}.${c.name}` : c.name }))], rows: out };
}
/** Run steps in order. Returns every intermediate table, stopping at the first failing step. */
export function runSteps(source, steps, env = { queries: {} }) {
  const states = [{ table: source }]; let t = source;
  for (const s of steps) { try { t = OPS[s.op].run(t, s.params, env); states.push({ table: t }); } catch (e) { states.push({ error: e.message }); break; } }
  return states;
}
export function toM(steps, sourceExpr = 'Csv.Document(File.Contents("C:\\PowerBI\\source.csv"), [Delimiter = ",", Encoding = 65001])') {
  const used = {}, out = [['Source', sourceExpr]]; let prev = 'Source';
  for (const s of steps) { let n = OPS[s.op].name(s.params); used[n] = (used[n] || 0) + 1; if (used[n] > 1) n += used[n] - 1; const id = /^\w+$/.test(n) ? n : `#"${n}"`; out.push([id, OPS[s.op].m(prev, s.params)]); prev = id; }
  return 'let\n' + out.map(([n, e]) => `    ${n} = ${e}`).join(',\n') + `\nin\n    ${prev}`;
}
export function profile(t) {
  return t.columns.map((c, i) => { const v = t.rows.map(r => r[i]), n = v.length || 1, bad = v.filter(isErr).length, empty = v.filter(x => x === null || x === '').length, cnt = new Map(); v.forEach(x => { if (!isErr(x)) cnt.set(key(x), (cnt.get(key(x)) || 0) + 1); }); const good = v.filter(x => x !== null && !isErr(x)); return { name: c.name, type: c.type, valid: (v.length - bad - empty) / n, error: bad / n, empty: empty / n, errors: bad, empties: empty, distinct: cnt.size, unique: [...cnt.values()].filter(x => x === 1).length, min: good.length ? good.reduce((a, b) => a < b ? a : b) : null, max: good.length ? good.reduce((a, b) => a > b ? a : b) : null }; });
}
/** Compare a result with a target. Column order and row order are ignored. Returns [] when equal, else reasons. */
export function compareTables(got, want, { types = true } = {}) {
  const issues = [], gn = got.columns.map(c => c.name), wn = want.columns.map(c => c.name);
  const miss = wn.filter(n => !gn.includes(n)), extra = gn.filter(n => !wn.includes(n));
  if (miss.length) issues.push(`Missing column${miss.length > 1 ? 's' : ''}: ${miss.join(', ')}.`); if (extra.length) issues.push(`Unexpected column${extra.length > 1 ? 's' : ''}: ${extra.join(', ')}.`);
  if (issues.length) return issues;
  if (types) for (const c of want.columns) if (c.type && c.type !== 'any') { const g = got.columns.find(x => x.name === c.name); if (g.type !== c.type) issues.push(`${c.name} is typed as ${TYPE_LABEL[g.type]}, expected ${TYPE_LABEL[c.type]}.`); }
  const errs = got.rows.flat().filter(isErr).length; if (errs > want.rows.flat().filter(isErr).length) issues.push(`${errs} cell${errs > 1 ? 's' : ''} still contain an error.`);
  if (got.rows.length !== want.rows.length) issues.push(`You have ${got.rows.length} rows, expected ${want.rows.length}.`);
  const norm = t => t.rows.map(r => wn.map(n => { const v = r[t.columns.findIndex(c => c.name === n)]; return v === null ? '\u0000' : isErr(v) ? 'E' : String(v); }).join('\u0001')).sort();
  if (!issues.length) { const a = norm(got), b = norm(want), i = a.findIndex((x, j) => x !== b[j]); if (i >= 0) { const bad = a.filter(x => !b.includes(x)); issues.push(`${bad.length || 1} row${bad.length > 1 ? 's' : ''} differ from the expected values. Example: ${(bad[0] || a[i]).split('\u0001').map(x => x === '\u0000' ? 'null' : x).join(', ')}.`); } }
  return issues;
}
