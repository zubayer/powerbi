// Pure grading functions. No DOM. Every check returns {ok, msg, detail?}.
import { Model, evaluate, makeContext, same, visual, splitDefinition, parse, formatValue, DaxError } from './engine/dax.js';
import { runSteps, compareTables, makeTable } from './engine/pq.js';

export function parseNumber(s, unit) {
  s = String(s ?? '').trim().toLowerCase(); if (!s) return { empty: true };
  if (['blank', '(blank)', 'null', 'no value'].includes(s)) return { value: null };
  const pct = /%$/.test(s), n = s.replace(/%$/, '').replace(/[$,\s]/g, ''); if (!/^-?(\d+\.?\d*|\.\d+)$/.test(n)) return { bad: true };
  return { value: parseFloat(n), pct };
}
const close = (a, b, tol) => Math.abs(a - b) <= tol + 1e-9;
/** Percent answers are stored in percent points: 2.3 means 2.3%. */
export function gradeNumber(p, raw) {
  const r = parseNumber(raw, p.unit); if (r.empty) return { ok: false, msg: 'Enter an answer first. Type "blank" when no value can be defined.' };
  if (r.bad) return { ok: false, msg: 'That is not a number. Use digits, for example 1250 or 2.3%.' };
  const tol = p.tol ?? (p.unit === '%' ? 0.05 : Number.isInteger(p.answer) ? 0 : 0.01);
  if (p.answer === null) return r.value === null ? { ok: true, msg: p.explain || 'Correct. The result is blank.' } : { ok: false, msg: r.value === 0 ? 'Zero would claim that a value was measured. Here the denominator is zero, so the ratio has no value.' : 'Look at the denominator. Can this ratio be defined at all?' };
  if (r.value === null) return { ok: false, msg: 'A value can be calculated here. Check that the denominator is not zero.' };
  if (close(r.value, p.answer, tol) || (p.unit === '%' && !r.pct && Math.abs(r.value) <= 1.5 && close(r.value * 100, p.answer, tol))) return { ok: true, msg: p.explain || 'Correct.' };
  for (const [v, m] of p.traps || []) if (v !== null && close(r.value, v, tol)) return { ok: false, msg: m };
  return { ok: false, msg: p.fail || `Not yet. ${r.value > p.answer ? 'Your value is too high.' : 'Your value is too low.'} Recheck which rows and which denominator you used.` };
}
export function gradeChoice(p, sel) {
  const s = Array.isArray(sel) ? sel : sel == null ? [] : [sel]; if (!s.length) return { ok: false, msg: 'Choose an option first.' };
  const good = p.options.map((o, i) => o.ok ? i : -1).filter(i => i >= 0);
  if (!p.multi) return { ok: !!p.options[s[0]].ok, msg: p.options[s[0]].why };
  const missed = good.filter(i => !s.includes(i)), wrong = s.filter(i => !p.options[i].ok);
  if (!missed.length && !wrong.length) return { ok: true, msg: good.map(i => p.options[i].why).filter(Boolean).join(' ') };
  return { ok: false, msg: wrong.length ? p.options[wrong[0]].why : `You are missing ${missed.length} more. Everything you chose so far is right.` };
}
export function gradeMatch(p, resp) { const bad = p.items.findIndex((it, i) => (resp || [])[i] !== it.a); if (bad < 0) return { ok: true, msg: p.explain || 'Every item is in the right place.' }; const n = p.items.filter((it, i) => (resp || [])[i] !== it.a).length; return { ok: false, msg: (resp || [])[bad] == null || resp[bad] === '' ? 'Choose a category for every item.' : `${n} to fix. Start with "${p.items[bad].t}": ${p.items[bad].why}`, bad: p.items.map((it, i) => (resp || [])[i] !== it.a) }; }
export function gradeOrder(p, resp) { const i = p.items.findIndex((t, k) => (resp || [])[k] !== t); if (i < 0) return { ok: true, msg: p.explain || 'That order works.' }; return { ok: false, msg: `The first ${i} ${i === 1 ? 'step is' : 'steps are'} right. Look again at position ${i + 1}. ${p.why || ''}`.trim() }; }
export function gradeRows(p, resp) { const want = new Set(p.answer), got = new Set(resp || []); const miss = [...want].filter(i => !got.has(i)), extra = [...got].filter(i => !want.has(i)); if (!miss.length && !extra.length) return { ok: true, msg: p.explain || 'Exactly the contributing rows.' }; return { ok: false, msg: extra.length ? `Row ${extra[0] + 1} should not contribute. Compare each of its values with every active filter.` : `${miss.length} contributing row${miss.length > 1 ? 's are' : ' is'} still missing.` }; }

const models = new WeakMap();
export function buildModel(def, extra) { if (!extra) { if (!models.has(def)) models.set(def, new Model(def)); return models.get(def); } return new Model({ ...def, measures: { ...(def.measures || {}), ...extra } }); }
/** A second dataset, derived from the first, so that typed-in constants fail. */
function probeModel(def, p) { const tables = {}; for (const [n, t] of Object.entries(def.tables)) { const fact = p.probe ? p.probe === n : (def.relationships || []).some(r => r.from.replace(/'/g, '').startsWith(n + '[')) || Object.keys(def.tables).length === 1; tables[n] = fact && t.rows.length > 2 ? { columns: t.columns, rows: t.rows.filter((_, i) => i % 3 !== 1) } : t; } return { ...def, tables }; }
export function daxCells(def, p, expr) {
  const cells = [], ctxs = [{ filters: {} }, ...(p.checks || []).map(f => ({ filters: f }))];
  const m = buildModel(def, p.extra); for (const c of ctxs) { const v = visual(m, { by: p.by || [], measures: [{ ast: expr }], filters: c.filters, total: true, keepBlank: true }); v.rows.forEach(r => cells.push({ filters: c.filters, keys: r.keys, value: r.values[0] })); cells.push({ filters: c.filters, keys: null, value: v.total[0] }); } return cells;
}
export function gradeDax(p, src) {
  if (!String(src || '').trim()) return { ok: false, msg: 'Write a formula first.' };
  const def = p.model; let mine; const { expr } = splitDefinition(src);
  try { const a = parse(expr), b = parse(splitDefinition(p.answer).expr); mine = daxCells(def, p, a); const want = daxCells(def, p, b);
    const i = mine.findIndex((c, k) => !same(c.value, want[k].value, p.tol || 1e-6));
    if (i >= 0) { const c = want[i], where = [c.keys ? `row ${c.keys.map(k => k ?? '(Blank)').join(', ')}` : 'the total', ...Object.entries(c.filters).map(([k, v]) => `slicer ${k} = ${v.join(', ')}`)].join(' with '); for (const [t, msg] of p.traps || []) { try { const tr = daxCells(def, p, parse(splitDefinition(t).expr)); if (tr.every((x, k) => same(x.value, mine[k].value))) return { ok: false, msg, cells: mine }; } catch { /* a trap that cannot run is ignored */ } } return { ok: false, msg: `The formula runs, but at ${where} it returns ${formatValue(mine[i].value, p.format)} and the expected value is ${formatValue(c.value, p.format)}.`, cells: mine }; }
    const pd = probeModel(def, p), pm = daxCells(pd, p, a), pw = daxCells(pd, p, b);
    if (pm.some((c, k) => !same(c.value, pw[k].value, p.tol || 1e-6))) return { ok: false, msg: 'It matches this table, but gives a wrong result when rows change. Avoid typing results or constants from the visible data.', cells: mine };
  } catch (e) { if (e instanceof DaxError) return { ok: false, msg: e.message, hint: e.hint, error: true, kind: e.kind }; throw e; }
  const note = p.prefer && !new RegExp(p.prefer, 'i').test(expr) ? ` Style note: ${p.preferWhy}` : '';
  return { ok: true, msg: (p.explain || 'Correct. Your formula returns the expected value in every tested context.') + note, cells: mine };
}
export function pqTables(p) { const mk = t => makeTable(t.columns, t.rows); return { source: mk(p.source), env: { queries: Object.fromEntries((p.queries || []).map(t => [t.name, mk(t)])) } }; }
export function pqTarget(p) { const { source, env } = pqTables(p); return p.target ? makeTable(p.target.columns, p.target.rows) : runSteps(source, p.solution, env).at(-1).table; }
export function gradePq(p, steps) { const { source, env } = pqTables(p), st = runSteps(source, steps || [], env), z = st.at(-1); if (z.error) return { ok: false, msg: `Step ${st.length - 1} fails: ${z.error}` }; if (!steps || !steps.length) return { ok: false, msg: 'Add at least one step.' }; const is = compareTables(z.table, pqTarget(p), { types: p.types !== false }); return is.length ? { ok: false, msg: is.join(' ') } : { ok: true, msg: p.explain || 'Your output matches the expected table, including types.' }; }
export function gradeModel(p, rels) { const norm = r => `${r.from}>${r.to}`; const got = (rels || []).map(norm), want = p.answer.map(norm); const miss = want.filter(x => !got.includes(x)), extra = got.filter(x => !want.includes(x)); if (!miss.length && !extra.length) return { ok: true, msg: p.explain || 'The model filters correctly.' }; if (extra.length) { const [f, t] = extra[0].split('>'); return { ok: false, msg: want.includes(`${t}>${f}`) ? `You connected ${f} to ${t} with the sides swapped. Put the repeated key on the "many" side.` : `The relationship ${f} to ${t} is not needed or uses the wrong key.` }; } return { ok: false, msg: `${miss.length} relationship${miss.length > 1 ? 's are' : ' is'} missing.` }; }
export function gradeVisual(p, v) { v = v || {}; if (!v.type) return { ok: false, msg: 'Choose a visual type.' }; if (!p.answer.types.includes(v.type)) return { ok: false, msg: p.typeWhy || 'That visual type makes this comparison hard to read. Think about what the reader must compare.' }; if (p.answer.axis && !p.answer.axis.includes(v.axis)) return { ok: false, msg: `Check the category field. The question asks for a comparison by ${p.answer.axis[0].replace(/.*\[|\]/g, '')}.` }; if (!p.answer.value.includes(v.value)) return { ok: false, msg: p.valueWhy || 'Check the value field. Which measure answers the question?' }; return { ok: true, msg: p.explain || 'That visual answers the question.' }; }
export function gradeText(p, r) { const t = (r?.text || '').trim(), n = t ? t.split(/\s+/).length : 0; if (n < (p.min || 20)) return { ok: false, msg: `Write at least ${p.min || 20} words. You have ${n}.` }; const c = r.checks || []; const miss = p.rubric.findIndex((_, i) => !c[i]); if (miss >= 0) return { ok: false, msg: `Reread your answer and tick each criterion only when it is met. Still open: ${p.rubric[miss]}` }; return { ok: true, msg: 'Recorded as self-assessed against the rubric.', self: true }; }
/** A simulated settings form: one choice per field, each wrong choice with its own reason. */
export function gradeForm(p, resp) { const r = resp || [], i = p.fields.findIndex((f, k) => !f.options[r[k]]?.ok); if (i < 0) return { ok: true, msg: p.explain || 'Every setting is right.' }; const o = p.fields[i].options[r[i]]; return { ok: false, field: i, msg: o ? `Look at **${p.fields[i].label}**. ${o.why}` : `Choose a value for **${p.fields[i].label}**.` }; }
export const GRADERS = { form: gradeForm, number: gradeNumber, choice: gradeChoice, match: gradeMatch, order: gradeOrder, rows: gradeRows, dax: gradeDax, pq: gradePq, model: gradeModel, visual: gradeVisual, text: gradeText };
export const gradePart = (p, resp) => GRADERS[p.type](p, resp);
/** The reference response for a part. Used by "Show answer" and by the automated tests. */
export function referenceResponse(p) { switch (p.type) { case 'number': return p.answer === null ? 'blank' : String(+(p.answer.toFixed(4))) + (p.unit === '%' ? '%' : ''); case 'choice': { const g = p.options.map((o, i) => o.ok ? i : -1).filter(i => i >= 0); return p.multi ? g : g[0]; } case 'match': return p.items.map(i => i.a); case 'order': return p.items.slice(); case 'rows': return p.answer.slice(); case 'dax': return p.answer; case 'pq': return p.solution; case 'form': return p.fields.map(f => f.options.findIndex(o => o.ok)); case 'model': return p.answer; case 'visual': return { type: p.answer.types[0], axis: p.answer.axis?.[0], value: p.answer.value[0] }; case 'text': return { text: p.sample, checks: p.rubric.map(() => true) }; } }
