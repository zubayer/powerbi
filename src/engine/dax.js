// Practice engine: a small interpreter for a documented SUBSET of DAX.
// It is NOT the Power BI engine. It parses text into a tree and walks the tree;
// learner input is never evaluated as JavaScript.
//
// Model: { tables: {Name: {columns:[..], rows:[{..}]}}, relationships: [{from:'Fact[Key]', to:'Dim[Key]', active, both}],
//          measures: {Name: 'expr'}, dateTable: 'Calendar[Date]' }
// Blank is null. Dates are ISO strings (YYYY-MM-DD).

/** kind: 'syntax' (the text cannot be read), 'unsupported' (this engine lacks it) or 'model' (a name, type or context problem). */
export class DaxError extends Error { constructor(msg, hint, kind = 'model') { super(msg); this.hint = hint; this.kind = kind; } }
const fail = (m, h) => { throw new DaxError(m, h); }, failUns = (m, h) => { throw new DaxError(m, h, 'unsupported'); };

/* ---------- tokenizer ---------- */
const OPS = ['&&', '||', '<>', '<=', '>=', '==', '=', '<', '>', '+', '-', '*', '/', '^', '&', '(', ')', ',', '{', '}'];
export function tokenize(src) {
  const t = []; let i = 0;
  if (/[\u201C\u201D\u2018\u2019]/.test(src)) fail('The formula contains curly quotation marks.', 'Replace them with straight quotes. Curly quotes often sneak in when copying from a document.');
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }
    if (src.startsWith('//', i) || src.startsWith('--', i)) { while (i < src.length && src[i] !== '\n') i++; continue; }
    if (src.startsWith('/*', i)) { const e = src.indexOf('*/', i); if (e < 0) fail('A comment starting with /* is never closed.'); i = e + 2; continue; }
    if (c === '"') { let s = ''; i++; for (;;) { if (i >= src.length) fail('A text value is missing its closing quote.'); if (src[i] === '"') { if (src[i + 1] === '"') { s += '"'; i += 2; continue; } i++; break; } s += src[i++]; } t.push({ k: 'str', v: s }); continue; }
    if (c === "'") { const e = src.indexOf("'", i + 1); if (e < 0) fail("A table name is missing its closing apostrophe (')."); t.push({ k: 'tbl', v: src.slice(i + 1, e) }); i = e + 1; continue; }
    if (c === '[') { const e = src.indexOf(']', i); if (e < 0) fail('A square bracket is opened but never closed.', 'Column and measure names sit inside [ and ].'); t.push({ k: 'col', v: src.slice(i + 1, e).trim() }); i = e + 1; continue; }
    if (c === ';') fail('Found a semicolon. This practice engine separates arguments with commas.', 'Some regional settings in Desktop use semicolons. Here, use commas.');
    const num = /^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(src.slice(i));
    if (num) { t.push({ k: 'num', v: parseFloat(num[0]) }); i += num[0].length; continue; }
    const id = /^[A-Za-z_][A-Za-z0-9_.]*/.exec(src.slice(i));
    if (id) { t.push({ k: 'id', v: id[0] }); i += id[0].length; continue; }
    const op = OPS.find(o => src.startsWith(o, i));
    if (op) { t.push({ k: 'op', v: op }); i += op.length; continue; }
    fail(`Unexpected character "${c}".`);
  }
  return t;
}

/* ---------- parser ---------- */
const PREC = { '||': 1, '&&': 2, '=': 3, '==': 3, '<>': 3, '<': 3, '>': 3, '<=': 3, '>=': 3, 'in': 3, '&': 4, '+': 5, '-': 5, '*': 6, '/': 6, '^': 8 };
export function parse(src) { try { return parseText(src); } catch (e) { if (e instanceof DaxError) e.kind = 'syntax'; throw e; } }
function parseText(src) {
  const t = tokenize(src); let p = 0;
  const peek = () => t[p], is = v => t[p] && t[p].k === 'op' && t[p].v === v;
  const isId = v => t[p] && t[p].k === 'id' && t[p].v.toUpperCase() === v;
  const eat = v => { if (!is(v)) fail(p >= t.length ? `The formula ends too early. Expected "${v}".` : `Expected "${v}" but found "${t[p].v}".`, v === ')' ? 'Count the opening and closing parentheses.' : undefined); p++; };
  function block() {
    if (!isId('VAR')) return expr(0);
    const vars = [];
    while (isId('VAR')) { p++; const n = t[p++]; if (!n || n.k !== 'id') fail('VAR must be followed by a name without spaces.'); eat('='); vars.push([n.v, expr(0)]); }
    if (!isId('RETURN')) fail('A VAR block needs RETURN before the final expression.', 'VAR stores a value. RETURN says which value the measure gives back.');
    p++; return { t: 'block', vars, body: expr(0) };
  }
  function expr(min) {
    let l = unary();
    for (;;) {
      const x = peek(); let op = x && (x.k === 'op' ? x.v : x.k === 'id' && x.v.toUpperCase() === 'IN' ? 'in' : null);
      const pr = PREC[op]; if (!op || !pr || pr <= min) break;       // equal precedence groups left to right
      p++; l = { t: 'bin', op, l, r: expr(pr) };
    }
    return l;
  }
  function unary() {
    if (is('-')) { p++; return { t: 'neg', e: expr(7) }; }
    if (is('+')) { p++; return unary(); }
    if (isId('NOT') && !(t[p + 1] && t[p + 1].v === '(')) { p++; return { t: 'call', f: 'NOT', a: [expr(2)] }; }
    return atom();
  }
  function atom() {
    const x = t[p++];
    if (!x) fail('The formula ends too early.', 'An operator or function is waiting for another value.');
    if (x.k === 'num' || x.k === 'str') return { t: 'lit', v: x.v };
    if (x.k === 'col') return { t: 'ref', c: x.v };
    if (x.k === 'tbl') { if (peek()?.k === 'col') return { t: 'colref', tb: x.v, c: t[p++].v }; return { t: 'name', v: x.v }; }
    if (x.k === 'op' && x.v === '(') { const e = block(); eat(')'); return e; }
    if (x.k === 'op' && x.v === '{') { const a = []; if (!is('}')) for (;;) { a.push(expr(0)); if (is(',')) p++; else break; } eat('}'); return { t: 'set', a }; }
    if (x.k === 'id') {
      if (peek()?.k === 'col') return { t: 'colref', tb: x.v, c: t[p++].v };
      if (is('(')) {
        p++; const a = [];
        if (!is(')')) for (;;) { if (is(',')) { a.push(null); p++; continue; } if (is(')')) { a.push(null); break; } a.push(block()); if (is(',')) { p++; continue; } break; }
        eat(')'); return { t: 'call', f: x.v.toUpperCase(), a };
      }
      return { t: 'name', v: x.v };
    }
    fail(`Unexpected "${x.v}".`);
  }
  if (!t.length) fail('The formula is empty.');
  const e = block();
  if (p < t.length) fail(`Unexpected "${t[p].v}" after the end of the expression.`, t[p].k === 'op' && t[p].v === ')' ? 'There is one closing parenthesis too many.' : 'Check for a missing operator or comma.');
  return e;
}
/** Split "Name = expr". The name is optional. */
export function splitDefinition(src) {
  const m = /^\s*(?:MEASURE\s+(?:'[^']*'|\w+)?\s*\[([^\]]+)\]|([A-Za-z_%][^=[\]"'(){}<>]*?))\s*=(?!=)([\s\S]+)$/i.exec(src.replace(/^\s*(\/\/|--).*$/gm, ''));
  if (m && !/^\s*VAR\s/i.test(src)) return { name: (m[1] || m[2]).trim(), expr: m[3] };
  return { name: null, expr: src };
}

/* ---------- values ---------- */
const ISO = /^\d{4}-\d\d-\d\d$/;
const isDate = v => typeof v === 'string' && ISO.test(v);
const toDay = s => Math.round(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5);
const fromDay = n => new Date(Math.round(n) * 864e5).toISOString().slice(0, 10);
const eomDay = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
export function addMonths(s, n) {
  const y0 = +s.slice(0, 4), m0 = +s.slice(5, 7) - 1, d = +s.slice(8, 10), k = y0 * 12 + m0 + n, y = Math.floor(k / 12), m = k - y * 12;
  return new Date(Date.UTC(y, m, Math.min(d, eomDay(y, m)))).toISOString().slice(0, 10);
}
const num = (v, what) => { if (v == null) return null; if (typeof v === 'number') return v; if (typeof v === 'boolean') return +v; if (isDate(v)) return toDay(v); if (/^-?\d+(\.\d+)?$/.test(v)) return +v; fail(`Cannot convert the text "${v}" to a number${what ? ' for ' + what : ''}.`, 'Check the column data type in Power Query.'); };
const truthy = v => v === true || (typeof v === 'number' && v !== 0);
const keyOf = v => v == null ? '\u0000' : typeof v + ':' + v;
function eq(a, b, strict) {
  if (a == null && b == null) return true;
  if (strict && (a == null || b == null)) return false;
  if (a == null) return b === 0 || b === '' || b === false;
  if (b == null) return a === 0 || a === '' || a === false;
  if (typeof a === 'string' && typeof b === 'string') return a.toLowerCase() === b.toLowerCase();
  if (typeof a !== typeof b) { if (typeof a === 'boolean' || typeof b === 'boolean') return num(a) === num(b); fail(`Cannot compare ${typeof a === 'string' ? 'text' : 'a number'} with ${typeof b === 'string' ? 'text' : 'a number'}.`, 'Text values need quotes, numbers do not. Check the column data type.'); }
  return a === b;
}
function cmp(a, b) { if (a == null && b == null) return 0; if (a == null) a = typeof b === 'string' ? '' : 0; if (b == null) b = typeof a === 'string' ? '' : 0; if (typeof a === 'string' && typeof b === 'string') return a < b ? -1 : a > b ? 1 : 0; if (typeof a !== typeof b && !(isDate(a) || isDate(b))) fail('Cannot compare text with a number.', 'Check the column data type.'); const x = num(a), y = num(b); return x < y ? -1 : x > y ? 1 : 0; }

/* ---------- model ---------- */
let FID = 1;
const NOVARS = Object.freeze(Object.create(null));
export class Model {
  constructor(def) {
    this.tables = {}; this.lc = Object.create(null); this.measures = Object.create(null); this.dateTable = def.dateTable || null;
    for (const [name, t] of Object.entries(def.tables)) {
      const columns = t.columns.slice(), rows = t.rows.map(r => Array.isArray(r) ? Object.fromEntries(columns.map((c, i) => [c, r[i]])) : r);
      this.tables[name] = { name, columns, rows, n: rows.length, blank: false }; this.lc[name.toLowerCase()] = name;
    }
    this.rels = (def.relationships || []).map((r, i) => {
      const a = this.col(r.from), b = this.col(r.to);
      const uniq = new Set(this.tables[b.t].rows.map(x => keyOf(x[b.c]))).size === this.tables[b.t].n;
      return { id: i, ft: a.t, fc: a.c, tt: b.t, tc: b.c, active: r.active !== false, both: !!r.both, many: r.many || !uniq };
    });
    // add the blank row on the one side when the many side has unmatched keys
    for (const r of this.rels) {
      if (r.many) continue;
      const D = this.tables[r.tt], keys = new Map(); D.rows.forEach((x, i) => { if (i < D.n) keys.set(keyOf(x[r.tc]), i); });
      const F = this.tables[r.ft]; r.map = new Int32Array(F.rows.length);
      F.rows.forEach((x, i) => { const k = keyOf(x[r.fc]); let j = x[r.fc] == null ? undefined : keys.get(k); if (j === undefined) { if (!D.blank) { D.blank = true; D.rows = D.rows.concat([Object.fromEntries(D.columns.map(c => [c, null]))]); } j = D.n; } r.map[i] = j; });
    }
    for (const [n, e] of Object.entries(def.measures || {})) this.define(n, e);
    this.cache = new Map();
  }
  table(n) { const k = this.lc[String(n).toLowerCase()]; if (!k) fail(`Cannot find table '${n}'.`, 'Available tables: ' + Object.keys(this.tables).join(', ') + '.'); return k; }
  col(s) { const m = /^'?([^'[]+)'?\[([^\]]+)\]$/.exec(s); if (!m) fail(`"${s}" is not a column reference.`); const t = this.table(m[1].trim()); return { t, c: this.colName(t, m[2]) }; }
  colName(t, c) { const T = this.tables[t], f = T.columns.find(x => x.toLowerCase() === c.trim().toLowerCase()); if (!f) fail(`Column '${c}' cannot be found in table '${t}'.`, `Columns in ${t}: ${T.columns.join(', ')}.`); return f; }
  define(name, expr) { this.measures[name.toLowerCase()] = { name, src: expr, ast: parse(expr) }; }
  measure(n) { return this.measures[n.toLowerCase()]; }

  /** Rows of table t visible in context cx: sorted array of row indices (may include the blank row). */
  visible(t, cx, viaRel = null) {
    const rels = this.activeRels(cx);
    const up = this.upstream(t, rels, viaRel == null ? null : viaRel.id);
    const fs = cx.filters.filter(f => up.has(f.t));
    const key = t + '|' + (viaRel ? viaRel.id : '') + '|' + cx.relSig + '|' + fs.map(f => f.id).join(',');
    const hit = this.cache.get(key); if (hit) return hit;
    const T = this.tables[t]; let cand = null;
    const own = fs.filter(f => f.t === t);
    const rowsF = own.filter(f => f.rows);
    if (rowsF.length) { rowsF.sort((a, b) => a.rows.size - b.rows.size); cand = [...rowsF[0].rows].sort((a, b) => a - b); for (const f of rowsF.slice(1)) cand = cand.filter(i => f.rows.has(i)); }
    else { cand = new Array(T.rows.length); for (let i = 0; i < cand.length; i++) cand[i] = i; }
    for (const f of own) if (f.keys) { const c = f.cols; cand = c.length === 1 ? cand.filter(i => f.keys.has(keyOf(T.rows[i][c[0]]))) : cand.filter(i => f.keys.has(c.map(x => keyOf(T.rows[i][x])).join('\u0001'))); }
    for (const r of rels) {
      if (viaRel && r.id === viaRel.id) continue;
      if (r.ft === t && fs.some(f => this.upstream(r.tt, rels, r.id).has(f.t))) {
        const vis = this.visible(r.tt, cx, r);
        if (r.map) { const ok = new Uint8Array(this.tables[r.tt].rows.length); for (const i of vis) ok[i] = 1; cand = cand.filter(i => i < r.map.length ? ok[r.map[i]] : false); }
        else { const ks = new Set(vis.map(i => keyOf(this.tables[r.tt].rows[i][r.tc]))); cand = cand.filter(i => ks.has(keyOf(T.rows[i][r.fc]))); }
      } else if (r.tt === t && (r.both || r.many2one) && fs.some(f => this.upstream(r.ft, rels, r.id).has(f.t))) {
        const vis = this.visible(r.ft, cx, r), ks = new Set(vis.map(i => keyOf(this.tables[r.ft].rows[i][r.fc])));
        const un = r.map ? new Set(vis.map(i => r.map[i])) : null;
        cand = cand.filter(i => un ? un.has(i) : ks.has(keyOf(T.rows[i][r.tc])));
      }
    }
    if (this.cache.size > 60000) this.cache.clear();
    this.cache.set(key, cand); return cand;
  }
  activeRels(cx) {
    if (!cx.useRel.length) return this._act || (this._act = this.rels.filter(r => r.active));
    const used = cx.useRel.map(id => this.rels[id]);
    return this.rels.filter(r => used.includes(r) || (r.active && !used.some(u => (u.ft === r.ft && u.tt === r.tt) || (u.ft === r.tt && u.tt === r.ft))));
  }
  upstream(t, rels, skip) {   // tables whose filters can reach t
    const k = t + '|' + skip + '|' + rels.map(r => r.id).join(); const m = this._up || (this._up = new Map()); if (m.has(k)) return m.get(k);
    const seen = new Set([t]), go = (x, sk) => { for (const r of rels) { if (r.id === sk) continue; if (r.ft === x && !seen.has(r.tt)) { seen.add(r.tt); go(r.tt, r.id); } if (r.tt === x && r.both && !seen.has(r.ft)) { seen.add(r.ft); go(r.ft, r.id); } } };
    go(t, skip); m.set(k, seen); return seen;
  }
  expanded(t) { const s = new Set([t]); const go = x => this.rels.forEach(r => { if (r.active && r.ft === x && !r.many && !s.has(r.tt)) { s.add(r.tt); go(r.tt); } }); go(t); return s; }
}

/* ---------- contexts ---------- */
class Cx {
  constructor(filters = [], base = null, useRel = [], user = null) { this.filters = filters; this.base = base || filters; this.useRel = useRel; this.relSig = useRel.join(); this.user = user; }
  with(filters, useRel) { return new Cx(filters, this.base, useRel || this.useRel, this.user); }
}
const keyFilter = (t, cols, keys) => ({ id: FID++, t, cols, keys });
/** filters: {'Table[Col]': [values]} -> context */
export function makeContext(model, filters = {}, base = null, user = null) {
  const fs = Object.entries(filters).filter(([, v]) => v != null).map(([k, v]) => { const { t, c } = model.col(k); return keyFilter(t, [c], new Set((Array.isArray(v) ? v : [v]).map(keyOf))); });
  const cx = new Cx(fs, null, [], user); if (base) { cx.filters = base.filters.concat(fs); cx.base = base.filters; } return cx;
}

/* Table values: {cols:[{n, t, c}], rows:[[..]], src: table name when rows are model rows, idx:[row numbers]} */
function tableOf(M, t, idx) { const T = M.tables[t]; return { cols: T.columns.map(c => ({ n: c, t, c })), src: t, idx, get rows() { const v = idx.map(i => T.columns.map(c => T.rows[i][c])); Object.defineProperty(this, 'rows', { value: v }); return v; }, get n() { return idx.length; } }; }
const nrows = tb => tb.src ? tb.idx.length : tb.rows.length;
const frame = (tb, i) => tb.src ? { t: tb.src, i: tb.idx[i] } : { cols: tb.cols, row: tb.rows[i] };

class Ev {
  constructor(M) { this.M = M; this.depth = 0; }
  scalar(e, cx, rc, vars) {
    const v = this.ev(e, cx, rc, vars);
    if (v && typeof v === 'object') { if (nrows(v) === 1 && v.cols.length === 1) return v.rows[0][0]; if (nrows(v) === 0 && v.cols.length === 1) return null; fail('The expression returns a table where a single value is expected.', 'Wrap the table in an aggregation such as COUNTROWS or SUMX.'); }
    return v;
  }
  table(e, cx, rc, vars) { const v = this.ev(e, cx, rc, vars); if (!v || typeof v !== 'object') fail('A table is expected here, but the expression returns a single value.', 'The first argument of functions such as SUMX and FILTER must be a table.'); return v; }
  rowValue(t, c, rc) {
    for (let k = rc.length - 1; k >= 0; k--) { const f = rc[k]; if (f.t === t) return { v: this.M.tables[t].rows[f.i][c] }; if (f.cols) { const j = f.cols.findIndex(x => x.t === t && x.c === c); if (j >= 0) return { v: f.row[j] }; } }
    return null;
  }
  measure(name, cx, rc) {
    const m = this.M.measure(name); if (++this.depth > 60) fail(`Measure [${name}] refers to itself, directly or through another measure.`, 'A circular dependency can never finish.');
    const r = this.scalar(m.ast, rc.length ? this.transition(cx, rc) : cx, [], NOVARS); this.depth--; return r;
  }
  /** Context transition: every row context becomes an equivalent filter. */
  transition(cx, rc) {
    let fs = cx.filters.slice();
    for (const f of rc) {
      if (f.t) { const T = this.M.tables[f.t]; if (!T.dup) { T.dup = new Map(); T.sig = T.rows.map(r => T.columns.map(c => keyOf(r[c])).join('\u0001')); T.sig.forEach((s, i) => { const a = T.dup.get(s); a ? a.push(i) : T.dup.set(s, [i]); }); } T.rf = T.rf || {}; T.exp = T.exp || this.M.expanded(f.t); fs = fs.filter(x => !T.exp.has(x.t)).concat(T.rf[f.i] || (T.rf[f.i] = { id: FID++, t: f.t, rows: new Set(T.dup.get(T.sig[f.i])) })); }
      else { const by = {}; f.cols.forEach((c, j) => { if (c.t) (by[c.t] = by[c.t] || []).push([c.c, f.row[j]]); }); for (const t in by) for (const [c, v] of by[t]) { fs = fs.filter(x => !(x.t === t && x.cols && x.cols.length === 1 && x.cols[0] === c)); fs.push(keyFilter(t, [c], new Set([keyOf(v)]))); } }
    }
    return cx.with(fs);
  }
  ev(e, cx, rc, vars) {
    if (!e) fail('An argument is missing.', 'Look for an empty place between two commas, or before a closing parenthesis.');
    switch (e.t) {
      case 'lit': return e.v;
      case 'neg': { const v = num(this.scalar(e.e, cx, rc, vars)); return v == null ? null : -v; }
      case 'block': { const v2 = Object.assign(Object.create(null), vars); for (const [n, x] of e.vars) v2[n.toLowerCase()] = this.ev(x, cx, rc, v2); return this.ev(e.body, cx, rc, v2); }
      case 'name': { const k = e.v.toLowerCase(); if (k in vars) return vars[k]; if (k === 'true') return true; if (k === 'false') return false; if (!this.M.lc[k]) fail(`"${e.v}" is not a table, variable or function in this model.`, 'Tables: ' + Object.keys(this.M.tables).join(', ') + '. Measures need square brackets.'); const t = this.M.table(e.v); return tableOf(this.M, t, this.M.visible(t, cx).filter(i => i < this.M.tables[t].n)); }
      case 'ref': {
        if (this.M.measure(e.c)) return this.measure(e.c, cx, rc);
        for (let k = rc.length - 1; k >= 0; k--) { const f = rc[k]; if (f.t) { const c = this.M.tables[f.t].columns.find(x => x.toLowerCase() === e.c.toLowerCase()); if (c) return this.M.tables[f.t].rows[f.i][c]; } else { const j = f.cols.findIndex(x => x.n.toLowerCase() === e.c.toLowerCase()); if (j >= 0) return f.row[j]; } }
        fail(`The name [${e.c}] is neither a measure nor a column available here.`, 'Measures: ' + (Object.values(this.M.measures).map(m => `[${m.name}]`).join(', ') || 'none defined yet') + '. Write columns as Table[Column].');
      }
      case 'colref': {
        const t = this.M.table(e.tb); if (this.M.measure(e.c) && !this.M.tables[t].columns.some(x => x.toLowerCase() === e.c.toLowerCase())) return this.measure(e.c, cx, rc);
        const c = this.M.colName(t, e.c), r = this.rowValue(t, c, rc); if (r) return r.v;
        fail(`A single value for column '${c}' in table '${t}' cannot be determined.`, 'A measure has no current row, so a bare column is ambiguous. Aggregate it, for example with SUM.');
      }
      case 'set': return { cols: [{ n: 'Value' }], rows: e.a.map(x => [this.scalar(x, cx, rc, vars)]) };
      case 'bin': return this.bin(e, cx, rc, vars);
      case 'call': { const f = Object.hasOwn(FN, e.f) && FN[e.f]; if (!f) throw new DaxError(`The function ${e.f} is not available in this practice engine.`, KNOWN.has(e.f) ? 'It is a real DAX function. Try it in Power BI Desktop.' : 'Check the spelling. If it is valid DAX, test it in Power BI Desktop.', 'unsupported'); if (e.a.length > (MAXARGS[e.f] ?? 99)) fail(`Too many arguments were passed to the ${e.f} function. It accepts at most ${MAXARGS[e.f]}.`, /^(SUM|AVERAGE|MIN|MAX|COUNT|DISTINCTCOUNT|COUNTROWS)$/.test(e.f) ? 'To add a filter, wrap the expression in CALCULATE.' : 'Check the commas and parentheses.'); return f.call(this, e.a, cx, rc, vars); }
    }
  }
  bin(e, cx, rc, vars) {
    if (e.op === '&&') return truthy(this.scalar(e.l, cx, rc, vars)) && truthy(this.scalar(e.r, cx, rc, vars));
    if (e.op === '||') return truthy(this.scalar(e.l, cx, rc, vars)) || truthy(this.scalar(e.r, cx, rc, vars));
    const a = this.scalar(e.l, cx, rc, vars);
    if (e.op === 'in') { const s = this.table(e.r, cx, rc, vars); return s.rows.some(r => eq(a, r[0])); }
    const b = this.scalar(e.r, cx, rc, vars);
    switch (e.op) {
      case '=': return eq(a, b); case '==': return eq(a, b, true); case '<>': return !eq(a, b);
      case '<': return cmp(a, b) < 0; case '>': return cmp(a, b) > 0; case '<=': return cmp(a, b) <= 0; case '>=': return cmp(a, b) >= 0;
      case '&': return (a == null ? '' : String(a)) + (b == null ? '' : String(b));
    }
    if (e.op === '+' || e.op === '-') {
      if (a == null && b == null) return null;
      if (isDate(a) && !isDate(b)) return fromDay(toDay(a) + (e.op === '+' ? 1 : -1) * (num(b) || 0));
      const x = num(a, e.op) || 0, y = num(b, e.op) || 0; return e.op === '+' ? x + y : x - y;
    }
    const x = num(a, e.op), y = num(b, e.op);
    if (e.op === '*') return x == null || y == null ? null : x * y;
    if (e.op === '^') return x == null && y == null ? null : Math.pow(x || 0, y || 0);
    if (x == null) return y === 0 || y == null ? (y === 0 ? NaN : null) : null;       // BLANK / n
    return x / (y || 0);                                                                // n / 0 = Infinity, 0 / 0 = NaN
  }
  /** Column reference used as an argument (not evaluated). */
  colArg(e, fn) { if (!e || e.t !== 'colref') fail(`${fn} expects a column written as Table[Column].`, e && e.t === 'ref' ? `[${e.c}] has no table name. Use the full Table[Column] form.` : e && e.t !== 'colref' ? `To aggregate an expression, use the X version, such as ${fn.replace(/X$/, '')}X.` : undefined); const t = this.M.table(e.tb); return { t, c: this.M.colName(t, e.c) }; }
  colValues(e, cx, fn) { const { t, c } = this.colArg(e, fn); const R = this.M.tables[t].rows; return this.M.visible(t, cx).map(i => R[i][c]); }
  distinct(e, cx, incBlank, fn) { const { t, c } = this.colArg(e, fn); const T = this.M.tables[t], seen = new Set(), out = []; for (const i of this.M.visible(t, cx)) { if (!incBlank && i >= T.n) continue; const v = T.rows[i][c], k = keyOf(v); if (!seen.has(k)) { seen.add(k); out.push([v]); } } return { cols: [{ n: c, t, c }], rows: out }; }
  iterate(a, cx, rc, vars, fn) { if (a.length < 2) fail(`${fn} needs a table and an expression.`, `${fn}( Table, expression evaluated for each row )`); const tb = this.table(a[0], cx, rc, vars), n = nrows(tb), out = []; for (let i = 0; i < n; i++) out.push(this.scalar(a[1], cx, rc.concat(frame(tb, i)), vars)); return out; }
  calculate(a, cx, rc, vars, asTable) {
    if (!a.length || !a[0]) fail('CALCULATE needs an expression as its first argument.');
    const outer = cx; let ctx = rc.length ? this.transition(cx, rc) : cx; let fs = ctx.filters.slice(), useRel = ctx.useRel.slice(); const add = [];
    for (let x of a.slice(1)) {
      if (!x) fail('CALCULATE has an empty filter argument.', 'Remove the extra comma.');
      let keep = false; if (x.t === 'call' && x.f === 'KEEPFILTERS') { keep = true; x = x.a[0]; }
      if (x.t === 'call' && x.f === 'USERELATIONSHIP') { const p = this.colArg(x.a[0], 'USERELATIONSHIP'), q = this.colArg(x.a[1], 'USERELATIONSHIP'); const r = this.M.rels.find(r => (r.ft === p.t && r.fc === p.c && r.tt === q.t && r.tc === q.c) || (r.ft === q.t && r.fc === q.c && r.tt === p.t && r.tc === p.c)); if (!r) fail('USERELATIONSHIP can only activate a relationship that already exists in the model.', 'Create it in Model view first, as an inactive relationship.'); useRel.push(r.id); continue; }
      if (x.t === 'call' && ['ALL', 'REMOVEFILTERS', 'ALLEXCEPT', 'ALLSELECTED', 'ALLNOBLANKROW'].includes(x.f)) { fs = this.removeFilters(x, fs, outer); continue; }
      if (x.t === 'bin' || (x.t === 'call' && ['NOT', 'AND', 'OR', 'ISBLANK'].includes(x.f))) add.push([this.predicate(x, outer, rc, vars), keep]);
      else add.push([this.tableFilter(this.table(x, outer, rc, vars)), keep]);
    }
    for (const [list, keep] of add) for (const f of list) {
      if (!keep) {
        fs = fs.filter(o => { if (o.t !== f.t) return true; if (f.rows) return false; if (o.rows) return true; return !o.cols.some(c => f.cols.includes(c)); });
        if (this.M.dateTable && f.cols) { const d = this.M.col(this.M.dateTable); if (f.t === d.t && f.cols.includes(d.c)) fs = fs.filter(o => o.t !== d.t); }
      }
    }
    for (const [list] of add) fs.push(...list);
    const c2 = new Cx(fs, ctx.base, useRel, ctx.user);
    // the original row context is still readable, but aggregations see the new filters
    return asTable ? this.table(a[0], c2, [], vars) : this.scalar(a[0], c2, [], vars);
  }
  removeFilters(x, fs, outer) {
    const a = x.a.filter(Boolean);
    if (!a.length) { return x.f === 'ALLSELECTED' ? outer.base.slice() : []; }
    if (x.f === 'ALLEXCEPT') { const t = this.M.table(a[0].v || a[0].tb), keep = a.slice(1).map(c => this.colArg(c, 'ALLEXCEPT')); const exp = this.M.expanded(t); return fs.filter(f => !exp.has(f.t) || (f.cols && f.cols.every(c => keep.some(k => k.t === f.t && k.c === c)))); }
    if (a[0].t === 'name') { const t = this.M.table(a[0].v), exp = this.M.expanded(t); const r = fs.filter(f => !exp.has(f.t)); return x.f === 'ALLSELECTED' ? r.concat(outer.base.filter(f => exp.has(f.t))) : r; }
    const cols = a.map(c => this.colArg(c, x.f)), hit = f => f.cols && f.cols.every(c => cols.some(k => k.t === f.t && k.c === c));
    const r = fs.filter(f => !hit(f)); return x.f === 'ALLSELECTED' ? r.concat(outer.base.filter(hit)) : r;
  }
  predicate(x, cx, rc, vars) {      // Table[Col] = value  ==>  FILTER(ALL(Table[Col]), ...)
    if (x.t === 'bin' && x.op === '&&') return [...this.predicate(x.l, cx, rc, vars), ...this.predicate(x.r, cx, rc, vars)];
    const cols = []; let hasMeasure = null;
    (function walk(M, n) { if (!n || typeof n !== 'object') return; if (n.t === 'colref') { const t = M.table(n.tb); cols.push([t, M.colName(t, n.c)]); return; } if (n.t === 'ref' && M.measure(n.c)) hasMeasure = n.c; if (n.t === 'call' && /^(SUM|AVERAGE|MEDIAN|STDEVX?\.[PS]|PERCENTILE\.INC|MIN|MAX|COUNT|DISTINCTCOUNT|CALCULATE|SUMX|SELECTEDVALUE|COUNTROWS)$/.test(n.f)) { if (n.f === 'CALCULATE') hasMeasure = 'CALCULATE'; return; } for (const k of ['l', 'r', 'e']) walk(M, n[k]); (n.a || []).forEach(y => walk(M, y)); })(this.M, x);
    if (hasMeasure) fail('A CALCULATE true/false filter cannot use a measure.', `Store the value in a VAR first, or use FILTER( VALUES(...), [${hasMeasure}] > ... ).`);
    if (!cols.length) fail('A CALCULATE filter must refer to a column.', 'Example: Production[ShiftID] = "A"');
    const t = cols[0][0]; if (cols.some(c => c[0] !== t)) fail('A CALCULATE true/false filter can only use columns from one table.', 'Use separate filter arguments for each table.');
    const cs = [...new Set(cols.map(c => c[1]))], T = this.M.tables[t], keys = new Set(), done = new Set();
    for (const r of T.rows) { const k = cs.map(c => keyOf(r[c])).join('\u0001'); if (done.has(k)) continue; done.add(k); if (truthy(this.scalar(x, cx, rc.concat({ cols: cs.map(c => ({ n: c, t, c })), row: cs.map(c => r[c]) }), vars))) keys.add(k); }
    return [keyFilter(t, cs, keys)];
  }
  tableFilter(tb) {
    if (tb.src) return [{ id: FID++, t: tb.src, rows: new Set(tb.idx) }];
    const by = {}; tb.cols.forEach((c, j) => { if (c.t) (by[c.t] = by[c.t] || []).push(j); });
    if (!Object.keys(by).length) fail('This table has no link to a model column, so it cannot filter the model.');
    return Object.entries(by).map(([t, js]) => keyFilter(t, js.map(j => tb.cols[j].c), new Set(tb.rows.map(r => js.map(j => keyOf(r[j])).join('\u0001')))));
  }
  dates(e, cx, rc, vars, fn) { if (e.t === 'colref') { const { t, c } = this.colArg(e, fn); this.dcol = { t, c }; const s = this.distinct(e, cx, false, fn).rows.map(r => r[0]).filter(v => v != null).sort(); return s; } const tb = this.table(e, cx, rc, vars); this.dcol = { t: tb.cols[0].t, c: tb.cols[0].c }; return tb.rows.map(r => r[0]).sort(); }
  dateTable(set) { const { t, c } = this.dcol; const all = new Set(this.M.tables[t].rows.map(r => r[c])); return { cols: [{ n: c, t, c }], rows: [...new Set(set)].filter(d => all.has(d)).sort().map(d => [d]) }; }
}

const nums = a => a.filter(v => v != null).map(v => num(v));
const sum = a => { const n = nums(a); return n.length ? n.reduce((x, y) => x + y, 0) : null; };
const ext = (a, s) => { const n = a.filter(v => v != null); return n.length ? n.reduce((x, y) => cmp(x, y) * s > 0 ? x : y) : null; };
const avg = a => { const n = nums(a); return n.length ? n.reduce((x, y) => x + y, 0) / n.length : null; };
// Statistics as Microsoft documents them: blanks are left out, STDEV needs two values, PERCENTILE.INC interpolates between ranks.
const quantile = (a, k) => { const n = nums(a).sort((x, y) => x - y); if (!n.length) return null; const p = k * (n.length - 1), i = Math.floor(p); return i + 1 < n.length ? n[i] + (p - i) * (n[i + 1] - n[i]) : n[i]; };
const stdev = (a, sample, fn) => { const n = nums(a); if (n.length < 2) fail(`${fn} needs at least two values, and here it found ${n.length}.`, 'One value has no spread. Use a group with more rows.'); const m = avg(n); return Math.sqrt(n.reduce((s, x) => s + (x - m) ** 2, 0) / (n.length - (sample ? 1 : 0))); };
const lit = (e, d) => e == null ? d : e.t === 'name' ? e.v.toUpperCase() : e.v;
const span = (from, to) => { const o = []; for (let d = toDay(from), z = toDay(to); d <= z; d++) o.push(fromDay(d)); return o; };
const shift = (d, n, u) => u === 'DAY' ? fromDay(toDay(d) + n) : addMonths(d, n * (u === 'YEAR' ? 12 : u === 'QUARTER' ? 3 : 1));
const S = (f) => function (a, cx, rc, v) { return f(a.map(x => x == null ? null : this.scalar(x, cx, rc, v))); };
const period = (sel, sh) => { // whole months move to whole months, as DATEADD does
  const out = new Set(); const last = d => +d.slice(8, 10) === eomDay(+d.slice(0, 4), +d.slice(5, 7) - 1); const has = new Set(sel);
  for (const d of sel) { const t = sh(d); out.add(t); if (last(d) && has.has(d.slice(0, 8) + '01')) { const e = eomDay(+t.slice(0, 4), +t.slice(5, 7) - 1); for (let k = +t.slice(8, 10); k <= e; k++) out.add(t.slice(0, 8) + String(k).padStart(2, '0')); } } return out;
};
export function formatValue(v, f) {
  if (v == null) return '(Blank)'; if (typeof v === 'boolean') return v ? 'True' : 'False'; if (typeof v === 'string') return v;
  if (Number.isNaN(v)) return 'NaN'; if (!Number.isFinite(v)) return v > 0 ? 'Infinity' : '-Infinity';
  const d = f && /\.(0+)/.exec(f) ? /\.(0+)/.exec(f)[1].length : 0;
  if (f && f.includes('%')) return (v * 100).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) + '%';
  if (f) return v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: f.includes(',') });
  return Number.isInteger(v) ? v.toLocaleString('en-US') : v.toLocaleString('en-US', { maximumFractionDigits: 4 });
}
const FN = {
  SUM(a, cx) { return sum(this.colValues(a[0], cx, 'SUM')); }, AVERAGE(a, cx) { return avg(this.colValues(a[0], cx, 'AVERAGE')); },
  MEDIAN(a, cx) { return quantile(this.colValues(a[0], cx, 'MEDIAN'), 0.5); },
  'PERCENTILE.INC'(a, cx, rc, v) { if (a.length < 2) fail('PERCENTILE.INC needs a column and a share.', 'PERCENTILE.INC( Table[Column], 0.9 )'); const k = num(this.scalar(a[1], cx, rc, v)); if (!(k >= 0 && k <= 1)) fail('The second argument of PERCENTILE.INC must be between 0 and 1.', 'Write 0.9 for the 90th percentile.'); return quantile(this.colValues(a[0], cx, 'PERCENTILE.INC'), k); },
  'STDEV.P'(a, cx) { return stdev(this.colValues(a[0], cx, 'STDEV.P'), false, 'STDEV.P'); }, 'STDEV.S'(a, cx) { return stdev(this.colValues(a[0], cx, 'STDEV.S'), true, 'STDEV.S'); },
  'STDEVX.P'(a, cx, rc, v) { return stdev(this.iterate(a, cx, rc, v, 'STDEVX.P'), false, 'STDEVX.P'); }, 'STDEVX.S'(a, cx, rc, v) { return stdev(this.iterate(a, cx, rc, v, 'STDEVX.S'), true, 'STDEVX.S'); },
  MIN(a, cx, rc, v) { return a.length > 1 ? ext(a.map(x => this.scalar(x, cx, rc, v)), -1) : ext(this.colValues(a[0], cx, 'MIN'), -1); },
  MAX(a, cx, rc, v) { return a.length > 1 ? ext(a.map(x => this.scalar(x, cx, rc, v)), 1) : ext(this.colValues(a[0], cx, 'MAX'), 1); },
  COUNT(a, cx) { return this.colValues(a[0], cx, 'COUNT').filter(x => x != null).length || null; }, COUNTA(a, cx) { return this.colValues(a[0], cx, 'COUNTA').filter(x => x != null).length || null; },
  COUNTBLANK(a, cx) { return this.colValues(a[0], cx, 'COUNTBLANK').filter(x => x == null || x === '').length || null; },
  COUNTROWS(a, cx, rc, v) { if (!a.length) fail('COUNTROWS needs a table here.', 'Write COUNTROWS( Production ).'); if (a[0].t === 'colref') fail('COUNTROWS counts the rows of a table, not a column.', `Write COUNTROWS( ${a[0].tb} ), or DISTINCTCOUNT for different values.`); return nrows(this.table(a[0], cx, rc, v)) || null; },
  DISTINCTCOUNT(a, cx) { return this.distinct(a[0], cx, true, 'DISTINCTCOUNT').rows.length || null; },
  SUMX(a, cx, rc, v) { return sum(this.iterate(a, cx, rc, v, 'SUMX')); }, AVERAGEX(a, cx, rc, v) { return avg(this.iterate(a, cx, rc, v, 'AVERAGEX')); },
  MINX(a, cx, rc, v) { return ext(this.iterate(a, cx, rc, v, 'MINX'), -1); }, MAXX(a, cx, rc, v) { return ext(this.iterate(a, cx, rc, v, 'MAXX'), 1); },
  COUNTX(a, cx, rc, v) { return this.iterate(a, cx, rc, v, 'COUNTX').filter(x => x != null).length || null; },
  CONCATENATEX(a, cx, rc, v) { return this.iterate(a, cx, rc, v, 'CONCATENATEX').map(x => x ?? '').join(a[2] ? this.scalar(a[2], cx, rc, v) : ''); },
  DIVIDE(a, cx, rc, v) { if (a.length < 2) fail('DIVIDE needs a numerator and a denominator.', 'DIVIDE( numerator, denominator )'); const n = num(this.scalar(a[0], cx, rc, v)), d = num(this.scalar(a[1], cx, rc, v)); if (!d) return a[2] ? this.scalar(a[2], cx, rc, v) : null; return n == null ? null : n / d; },
  IF(a, cx, rc, v) { return truthy(this.scalar(a[0], cx, rc, v)) ? this.ev(a[1], cx, rc, v) : a[2] ? this.ev(a[2], cx, rc, v) : null; },
  SWITCH(a, cx, rc, v) { const x = this.scalar(a[0], cx, rc, v); let i = 1; for (; i + 1 < a.length; i += 2) if (eq(x, this.scalar(a[i], cx, rc, v))) return this.scalar(a[i + 1], cx, rc, v); return i < a.length ? this.scalar(a[i], cx, rc, v) : null; },
  AND: S(a => truthy(a[0]) && truthy(a[1])), OR: S(a => truthy(a[0]) || truthy(a[1])), NOT: S(a => !truthy(a[0])),
  ISBLANK: S(a => a[0] == null), BLANK: () => null, TRUE: () => true, FALSE: () => false, COALESCE: S(a => a.find(x => x != null) ?? null),
  ABS: S(a => a[0] == null ? null : Math.abs(num(a[0]))), INT: S(a => a[0] == null ? null : Math.floor(num(a[0]))), MOD: S(a => { const d = num(a[1]); return num(a[0]) - d * Math.floor(num(a[0]) / d); }),
  ROUND: S(a => { if (a[0] == null) return null; const k = 10 ** (num(a[1]) || 0), x = num(a[0]); return Math.sign(x) * Math.round(Math.abs(x) * k + 1e-9) / k; }), SQRT: S(a => Math.sqrt(num(a[0]))),
  FORMAT: S(a => a[0] == null ? '' : a[1] === 'Percent' ? formatValue(num(a[0]), '0.00%') : formatValue(isDate(a[0]) ? a[0] : num(a[0]), String(a[1]))),
  CALCULATE(a, cx, rc, v) { return this.calculate(a, cx, rc, v, false); }, CALCULATETABLE(a, cx, rc, v) { return this.calculate(a, cx, rc, v, true); },
  FILTER(a, cx, rc, v) { if (a.length < 2) fail('FILTER needs a table and a condition.'); const tb = this.table(a[0], cx, rc, v), keep = []; for (let i = 0, n = nrows(tb); i < n; i++) if (truthy(this.scalar(a[1], cx, rc.concat(frame(tb, i)), v))) keep.push(i); return tb.src ? tableOf(this.M, tb.src, keep.map(i => tb.idx[i])) : { cols: tb.cols, rows: keep.map(i => tb.rows[i]) }; },
  ALL(a, cx) { if (!a.length) fail('ALL() without arguments only works inside CALCULATE.'); if (a[0].t === 'name') { const t = this.M.table(a[0].v); return tableOf(this.M, t, this.M.tables[t].rows.map((_, i) => i)); } const cs = a.map(x => this.colArg(x, 'ALL')), T = this.M.tables[cs[0].t], seen = new Set(), rows = []; for (const r of T.rows) { const k = cs.map(c => keyOf(r[c.c])).join('\u0001'); if (!seen.has(k)) { seen.add(k); rows.push(cs.map(c => r[c.c])); } } return { cols: cs.map(c => ({ n: c.c, t: c.t, c: c.c })), rows }; },
  ALLSELECTED(a, cx, rc, v) { const c2 = cx.with(this.removeFilters({ f: 'ALLSELECTED', a }, cx.filters, cx)); return a[0]?.t === 'name' ? this.table(a[0], c2, [], v) : this.distinct(a[0], c2, true, 'ALLSELECTED'); },
  REMOVEFILTERS() { fail('REMOVEFILTERS can only be used as a filter argument of CALCULATE.'); },
  VALUES(a, cx, rc, v) { if (a[0]?.t === 'name') { const t = this.M.table(a[0].v); return tableOf(this.M, t, this.M.visible(t, cx)); } return this.distinct(a[0], cx, true, 'VALUES'); },
  DISTINCT(a, cx, rc, v) { return a[0]?.t === 'colref' ? this.distinct(a[0], cx, false, 'DISTINCT') : this.table(a[0], cx, rc, v); },
  RELATED(a, cx, rc) {
    const { t, c } = this.colArg(a[0], 'RELATED'); const own = this.rowValue(t, c, rc); if (own) return own.v;
    for (let k = rc.length - 1; k >= 0; k--) if (rc[k].t) { const path = (x, i, seen) => { if (x === t) return i; for (const r of this.M.rels) if (r.active && r.map && r.ft === x && !seen.includes(r.tt)) { const z = i < r.map.length ? path(r.tt, r.map[i], seen.concat(r.tt)) : undefined; if (z !== undefined) return z; } }; const i = path(rc[k].t, rc[k].i, [rc[k].t]); if (i !== undefined) return this.M.tables[t].rows[i][c]; }
    fail(rc.length ? `No many-to-one relationship leads from the current row to '${t}'.` : 'RELATED needs a current row.', rc.length ? 'Check the relationship in Model view.' : 'Use it inside an iterator such as SUMX, or in a calculated column.');
  },
  RELATEDTABLE(a, cx, rc, v) { return this.calculate(a, cx, rc, v, true); },
  SELECTEDVALUE(a, cx, rc, v) { const d = this.distinct(a[0], cx, true, 'SELECTEDVALUE').rows; return d.length === 1 ? d[0][0] : a[1] ? this.scalar(a[1], cx, rc, v) : null; },
  HASONEVALUE(a, cx) { return this.distinct(a[0], cx, true, 'HASONEVALUE').rows.length === 1; },
  ISFILTERED(a, cx) { const { t, c } = this.colArg(a[0], 'ISFILTERED'); return cx.filters.some(f => f.t === t && (f.rows || f.cols.includes(c))); },
  ISINSCOPE(a, cx) { const { t, c } = this.colArg(a[0], 'ISINSCOPE'); return cx.filters.some(f => f.group && f.t === t && f.cols && f.cols.includes(c)); },
  RANKX(a, cx, rc, v) { const vals = this.iterate(a, cx, rc, v, 'RANKX').map(x => num(x) ?? 0), me = num(this.scalar(a[2] || a[1], cx, rc, v)) ?? 0, asc = lit(a[3], 'DESC') === 'ASC' || lit(a[3]) === 1, dense = lit(a[4], 'SKIP') === 'DENSE'; const better = vals.filter(x => asc ? x < me - 1e-12 : x > me + 1e-12); return 1 + (dense ? new Set(better).size : better.length); },
  TOPN(a, cx, rc, v) { const n = num(this.scalar(a[0], cx, rc, v)), tb = this.table(a[1], cx, rc, v), asc = lit(a[3], 'DESC') === 'ASC'; const k = []; for (let i = 0, m = nrows(tb); i < m; i++) k.push([i, a[2] ? num(this.scalar(a[2], cx, rc.concat(frame(tb, i)), v)) ?? 0 : 0]); k.sort((x, y) => asc ? x[1] - y[1] : y[1] - x[1]); const cut = k[Math.min(n, k.length) - 1]?.[1]; const pick = n <= 0 ? [] : k.filter(x => asc ? x[1] <= cut : x[1] >= cut).map(x => x[0]); return tb.src ? tableOf(this.M, tb.src, pick.map(i => tb.idx[i])) : { cols: tb.cols, rows: pick.map(i => tb.rows[i]) }; },
  ADDCOLUMNS(a, cx, rc, v) { const tb = this.table(a[0], cx, rc, v), ex = []; for (let i = 1; i + 1 < a.length; i += 2) ex.push([lit(a[i]), a[i + 1]]); return { cols: tb.cols.concat(ex.map(([n]) => ({ n }))), rows: Array.from({ length: nrows(tb) }, (_, i) => tb.rows[i].concat(ex.map(([, e]) => this.scalar(e, cx, rc.concat(frame(tb, i)), v)))) }; },
  SUMMARIZE(a, cx, rc, v) { const tb = this.table(a[0], cx, rc, v); if (!tb.src) fail('SUMMARIZE here needs a model table as its first argument.'); const cs = a.slice(1).map(x => { if (x.t !== 'colref') failUns('This practice engine supports SUMMARIZE for grouping columns only.', 'Add calculations with ADDCOLUMNS.'); return this.colArg(x, 'SUMMARIZE'); }), seen = new Set(), rows = []; for (const i of tb.idx) { const vals = cs.map((c, j) => c.t === tb.src ? this.M.tables[c.t].rows[i][c.c] : FN.RELATED.call(this, [a[j + 1]], cx, [{ t: tb.src, i }])); const k = vals.map(keyOf).join('\u0001'); if (!seen.has(k)) { seen.add(k); rows.push(vals); } } return { cols: cs.map(c => ({ n: c.c, t: c.t, c: c.c })), rows }; },
  DATE: S(a => new Date(Date.UTC(num(a[0]), num(a[1]) - 1, num(a[2]))).toISOString().slice(0, 10)), YEAR: S(a => a[0] == null ? null : +a[0].slice(0, 4)), MONTH: S(a => a[0] == null ? null : +a[0].slice(5, 7)), DAY: S(a => a[0] == null ? null : +a[0].slice(8, 10)),
  EOMONTH: S(a => { const d = addMonths(a[0].slice(0, 8) + '01', num(a[1])); return d.slice(0, 8) + String(eomDay(+d.slice(0, 4), +d.slice(5, 7) - 1)).padStart(2, '0'); }), EDATE: S(a => addMonths(a[0], num(a[1]))),
  DATEDIFF(a, cx, rc, v) { const x = this.scalar(a[0], cx, rc, v), y = this.scalar(a[1], cx, rc, v), u = lit(a[2]); if (x == null || y == null) return null; const mi = s => +s.slice(0, 4) * 12 + +s.slice(5, 7); return u === 'DAY' ? toDay(y) - toDay(x) : u === 'MONTH' ? mi(y) - mi(x) : u === 'YEAR' ? +y.slice(0, 4) - +x.slice(0, 4) : failUns('This practice engine supports DAY, MONTH and YEAR in DATEDIFF.'); },
  DATEADD(a, cx, rc, v) { const d = this.dates(a[0], cx, rc, v, 'DATEADD'), n = num(this.scalar(a[1], cx, rc, v)), u = lit(a[2]); return this.dateTable(period(d, x => shift(x, n, u))); },
  SAMEPERIODLASTYEAR(a, cx, rc, v) { return this.dateTable(period(this.dates(a[0], cx, rc, v, 'SAMEPERIODLASTYEAR'), x => shift(x, -1, 'YEAR'))); },
  PREVIOUSMONTH(a, cx, rc, v) { const d = this.dates(a[0], cx, rc, v, 'PREVIOUSMONTH'); if (!d.length) return this.dateTable([]); const m = addMonths(d[0].slice(0, 8) + '01', -1); return this.dateTable(span(m, m.slice(0, 8) + eomDay(+m.slice(0, 4), +m.slice(5, 7) - 1))); },
  DATESINPERIOD(a, cx, rc, v) { const { t, c } = this.colArg(a[0], 'DATESINPERIOD'); this.dcol = { t, c }; const s = this.scalar(a[1], cx, rc, v), n = num(this.scalar(a[2], cx, rc, v)), u = lit(a[3]); this.dcol = { t, c }; if (s == null) return this.dateTable([]); const e = shift(s, n, u); return this.dateTable(n < 0 ? span(fromDay(toDay(e) + 1), s) : span(s, fromDay(toDay(e) - 1))); },
  DATESBETWEEN(a, cx, rc, v) { const { t, c } = this.colArg(a[0], 'DATESBETWEEN'), x = this.scalar(a[1], cx, rc, v), y = this.scalar(a[2], cx, rc, v); this.dcol = { t, c }; const all = this.M.tables[t].rows.map(r => r[c]).filter(Boolean).sort(); return this.dateTable(span(x ?? all[0], y ?? all[all.length - 1])); },
  DATESYTD(a, cx, rc, v) { const d = this.dates(a[0], cx, rc, v, 'DATESYTD'); if (!d.length) return this.dateTable([]); const z = d[d.length - 1]; return this.dateTable(span(z.slice(0, 4) + '-01-01', z)); },
  DATESMTD(a, cx, rc, v) { const d = this.dates(a[0], cx, rc, v, 'DATESMTD'); if (!d.length) return this.dateTable([]); const z = d[d.length - 1]; return this.dateTable(span(z.slice(0, 8) + '01', z)); },
  TOTALYTD(a, cx, rc, v) { return this.calculate([a[0], { t: 'call', f: 'DATESYTD', a: [a[1]] }, ...a.slice(2)], cx, rc, v); },
  LASTDATE(a, cx, rc, v) { const d = this.dates(a[0], cx, rc, v, 'LASTDATE'); return this.dateTable(d.slice(-1)); }, FIRSTDATE(a, cx, rc, v) { const d = this.dates(a[0], cx, rc, v, 'FIRSTDATE'); return this.dateTable(d.slice(0, 1)); },
  USERPRINCIPALNAME(a, cx) { return cx.user || 'you@example.com'; }, USERNAME(a, cx) { return cx.user || 'you@example.com'; },
  KEEPFILTERS() { fail('KEEPFILTERS can only be used as a filter argument of CALCULATE.'); }, USERELATIONSHIP() { fail('USERELATIONSHIP can only be used inside CALCULATE.'); },
};
const MAXARGS = Object.fromEntries('BLANK0 TRUE0 FALSE0 MEDIAN1 STDEV.P1 STDEV.S1 STDEVX.P2 STDEVX.S2 PERCENTILE.INC2 ABS1 AVERAGE1 COUNT1 COUNTA1 COUNTBLANK1 COUNTROWS1 DATESMTD1 DAY1 DISTINCT1 DISTINCTCOUNT1 FIRSTDATE1 HASONEVALUE1 INT1 ISBLANK1 ISFILTERED1 ISINSCOPE1 LASTDATE1 MONTH1 NOT1 PREVIOUSMONTH1 RELATED1 RELATEDTABLE1 SAMEPERIODLASTYEAR1 SQRT1 SUM1 VALUES1 YEAR1 AND2 OR2 AVERAGEX2 COUNTX2 DATESYTD2 EDATE2 EOMONTH2 FILTER2 MAX2 MIN2 MOD2 ROUND2 SELECTEDVALUE2 SUMX2 DATE3 DATEADD3 DATEDIFF3 DATESBETWEEN3 DIVIDE3 FORMAT3 IF3 MAXX3 MINX3 DATESINPERIOD4 TOTALYTD4 RANKX5'.split(' ').map(x => [x.slice(0, -1), +x.slice(-1)]));
export const SUPPORTED = Object.keys(FN).sort();
export const KNOWN = new Set('LOOKUPVALUE GENERATESERIES CALENDAR CALENDARAUTO SUMMARIZECOLUMNS TREATAS CROSSFILTER WINDOW OFFSET INDEX RANK EARLIER UNION INTERSECT EXCEPT GENERATE ROW DATATABLE PARALLELPERIOD NEXTMONTH TOTALMTD TOTALQTD MEDIANX PERCENTILEX.INC PERCENTILE.EXC SEARCH FIND LEFT RIGHT MID LEN UPPER LOWER SUBSTITUTE TODAY NOW WEEKDAY WEEKNUM PRODUCT CEILING FLOOR LASTNONBLANK FIRSTNONBLANK CONTAINS GROUPBY SELECTCOLUMNS PARALLELPERIOD VAR.P LN EXP POWER'.split(' '));

/* ---------- public API ---------- */
export function evaluate(model, expr, cx) { const ast = typeof expr === 'string' ? parse(splitDefinition(expr).expr) : expr; return new Ev(model).scalar(ast, cx || new Cx(), [], NOVARS); }
/** Calculated column: evaluate per row of a table. */
export function evaluateColumn(model, table, expr) { const t = model.table(table), ast = parse(splitDefinition(expr).expr); return model.tables[t].rows.slice(0, model.tables[t].n).map((_, i) => new Ev(model).scalar(ast, new Cx(), [{ t, i }], NOVARS)); }
/** Evaluate measures grouped by columns, the way a visual does. Rows where every measure is blank are dropped. */
export function visual(model, { by = [], measures = [], filters = {}, base = null, total = false, keepBlank = false, user = null }) {
  const b = base || makeContext(model, filters, null, user); b.base = b.filters;
  const ev = new Ev(model), cols = by.map(c => model.col(c));
  const lists = cols.map(({ t, c }) => { const T = model.tables[t], s = new Map(); for (const i of model.visible(t, b)) s.set(keyOf(T.rows[i][c]), T.rows[i][c]); return [...s.values()]; });
  const asts = measures.map(m => typeof m === 'string' ? (model.measure(m) ? model.measure(m).ast : parse(splitDefinition(m).expr)) : m.ast);
  const rows = []; const go = (k, vals, fs) => { if (k === lists.length) { const cx = b.with(fs); const v = asts.map(a => ev.scalar(a, cx, [], NOVARS)); if (keepBlank || v.some(x => x != null)) rows.push({ keys: vals, values: v }); return; } for (const val of lists[k]) go(k + 1, vals.concat([val]), fs.concat(Object.assign(keyFilter(cols[k].t, [cols[k].c], new Set([keyOf(val)])), { group: true }))); };
  if (lists.length) go(0, [], b.filters);
  const tot = total || !lists.length ? asts.map(a => ev.scalar(a, b, [], NOVARS)) : null;
  return { rows, total: tot };
}
export function visibleRows(model, table, cx) { const t = model.table(table), T = model.tables[t]; return model.visible(t, cx).filter(i => i < T.n); }
/** Compare two results with tolerance; both blank counts as equal. */
export function same(a, b, tol = 1e-6) { if (a == null || b == null) return a == null && b == null; if (typeof a === 'number' && typeof b === 'number') { if (Number.isNaN(a) || Number.isNaN(b)) return Number.isNaN(a) && Number.isNaN(b); if (a === b) return true; return Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)); } return a === b; }
