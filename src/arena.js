// Practice Arena rules without DOM: the saved record, the choice of the five daily questions, and the count of practice days.
import { parseNumber } from './grade.js';
export const ARENA_VERSION = 1, KEEP_DAYS = 400;
export const emptyArena = () => ({ v: ARENA_VERSION, q: {}, days: {} });
const isObj = x => x && typeof x === 'object' && !Array.isArray(x), DAY = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, ID = /^[a-z][a-z-]{1,30}$/;
/** Keeps only what this version understands. Unknown question ids stay, so an update of the questions never erases a result. */
export function cleanArena(x) {
  const a = emptyArena(); if (!isObj(x) || x.v !== ARENA_VERSION) return a;
  if (isObj(x.q)) for (const [id, r] of Object.entries(x.q)) if (ID.test(id) && isObj(r) && ['ok', 'no'].includes(r.s) && typeof r.t === 'number' && r.t > 0) a.q[id] = { s: r.s, t: r.t, n: Number.isInteger(r.n) && r.n > 0 ? r.n : 1 };
  if (isObj(x.days)) for (const k of Object.keys(x.days).filter(k => DAY.test(k)).sort().slice(-KEEP_DAYS)) { const d = x.days[k]; if (isObj(d) && Array.isArray(d.ids) && d.ids.length === 5 && d.ids.every(i => typeof i === 'string' && ID.test(i)) && Array.isArray(d.r)) a.days[k] = { ids: [...d.ids], r: d.ids.map((_, i) => typeof d.r[i] === 'boolean' ? d.r[i] : null) }; }
  return a;
}
/** The date of the learner's own clock, not UTC. */
export const dayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
/** One question of each type: first the new ones from easy to hard, then the missed ones, then the ones not seen for the longest time. */
export function pickFive(arena, questions, types) {
  return types.map(type => { const list = questions.filter(q => q.type === type), rec = q => arena.q[q.id], old = l => l.sort((a, b) => rec(a).t - rec(b).t)[0]; return (list.find(q => !rec(q)) || old(list.filter(q => rec(q).s === 'no')) || old([...list])).id; });
}
/** Returns the set of a day. The set is fixed when it is opened first. A question that no longer exists is replaced if it has no answer. */
export function openDay(arena, key, questions, types) {
  const known = new Set(questions.map(q => q.id)); let d = arena.days[key];
  if (!d) { d = arena.days[key] = { ids: pickFive(arena, questions, types), r: types.map(() => null) }; const all = Object.keys(arena.days).sort(); all.slice(0, Math.max(0, all.length - KEEP_DAYS)).forEach(k => delete arena.days[k]); }
  else if (d.ids.some(i => !known.has(i))) { const fresh = pickFive(arena, questions, types); d.ids = d.ids.map((id, i) => known.has(id) ? id : fresh[i]); d.r = d.r.map((r, i) => known.has(d.ids[i]) ? r : null); }
  return d;
}
export const isDone = d => !!d && d.r.every(r => r !== null);
/** A missed day never sets this number back. */
export const daysPracticed = arena => Object.values(arena.days).filter(isDone).length;
export function record(arena, id, ok, t = Date.now()) { const r = arena.q[id]; arena.q[id] = { s: ok ? 'ok' : 'no', t, n: (r?.n || 0) + 1 }; }
export const statusOf = (arena, q, drills = {}) => q.type === 'lab' ? drills[q.id]?.solved ? 'solved' : 'new' : { ok: 'solved', no: 'missed' }[arena.q[q.id]?.s] || 'new';
/** An empty field, an unreadable number or a formula with a syntax error is not an answer yet, so it does not use up the one try. */
export function isAnswer(part, value, result) { if (result.error || value == null) return false; if (part.type === 'number') { const n = parseNumber(value); return !n.empty && !n.bad; } if (part.type === 'dax') return !!String(value).trim(); return true; }
