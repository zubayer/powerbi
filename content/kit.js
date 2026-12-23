// Small constructors that keep lesson files readable.
export const CHECKED = '2026-12-23';
export const T = (name, columns, rows, note, formats) => ({ name, columns: columns.split(','), rows, note, formats });
export const O = (t, why, ok = false) => ({ t, why, ok });
export const Y = (t, why) => ({ t, why, ok: true });
export const choice = (prompt, ...options) => ({ type: 'choice', prompt, options });
export const multi = (prompt, ...options) => ({ type: 'choice', multi: true, prompt, options });
export const num = (prompt, answer, o = {}) => ({ type: 'number', prompt, answer, ...o });
export const pct = (prompt, answer, o = {}) => ({ type: 'number', unit: '%', prompt, answer, ...o });
export const match = (prompt, cats, items, explain) => ({ type: 'match', prompt, cats, items: items.map(([t, a, why]) => ({ t, a, why })), explain });
export const order = (prompt, items, why, explain) => ({ type: 'order', prompt, items, why, explain });
export const dax = (prompt, model, answer, o = {}) => ({ type: 'dax', prompt, model, answer, ...o });
export const pq = (prompt, source, solution, o = {}) => ({ type: 'pq', prompt, source, solution, ...o });
export const rows = (prompt, table, answer, explain) => ({ type: 'rows', prompt, table, answer, explain });
export const rel = (prompt, model, answer, o = {}) => ({ type: 'model', prompt, model, answer, ...o });
export const vis = (prompt, o) => ({ type: 'visual', prompt, ...o });
export const text = (prompt, rubric, sample, min = 25) => ({ type: 'text', prompt, rubric, sample, min });
export const S = (op, params = {}) => ({ op, params });
/** Pick variant data by number, cycling through the list. */
export const pick = (n, list) => list[((n % list.length) + list.length) % list.length];
const ML = 'https://learn.microsoft.com/en-us/';
export const learn = (t, path) => ({ t, u: ML + path });
export const sum = (rows, i) => rows.reduce((a, r) => a + (r[i] || 0), 0);
export const r2 = (x, d = 2) => +x.toFixed(d);
/** Raw text rows, as a CSV delivers them. Everything is text until a type step runs. */
export const raw = (name, columns, lines) => ({ name, columns: columns.split(','), rows: lines.trim().split('\n').map(l => l.split(',').map((x, i) => i === 0 ? x.replace(/^ {2,}/, '') : x)) });
/** Typed table for transformation tasks: tt('Runs', 'RunID,Units:whole', rows). */
export const tt = (name, columns, rows) => ({ name, columns: columns.split(',').map(c => { const [n, type = 'text'] = c.split(':'); return { name: n, type }; }), rows });
const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** Continuous daily calendar for full years. */
export const calendar = (y0, y1) => { const rows = []; for (let d = Date.UTC(y0, 0, 1); d <= Date.UTC(y1, 11, 31); d += 864e5) { const x = new Date(d), m = x.getUTCMonth(); rows.push([x.toISOString().slice(0, 10), x.getUTCFullYear(), MN[m], m + 1, x.getUTCFullYear() * 100 + m + 1]); } return { name: 'Calendar', columns: ['Date', 'Year', 'Month', 'MonthNumber', 'YearMonth'], rows }; };
/** Two runs per month from a list of monthly totals, split 40/60, starting at yyyy-01. */
export const monthlyRuns = (name, y0, totals, col = 'Units') => ({ name, columns: ['Date', col], rows: totals.flatMap((v, i) => { const y = y0 + Math.floor(i / 12), m = String(i % 12 + 1).padStart(2, '0'); return v == null ? [] : [[`${y}-${m}-06`, Math.round(v * 0.4)], [`${y}-${m}-20`, v - Math.round(v * 0.4)]]; }) });
