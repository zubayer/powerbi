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
