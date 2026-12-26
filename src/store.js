import { cleanReport } from './report-model.js'; import { emptyStudio, cleanStudio } from './studio/state.js'; import { ARENA_VERSION, emptyArena, cleanArena } from './arena.js';
// Progress store. Everything lives in this browser (localStorage). No network calls.
export const KEY = 'powerbi-learning-lab.progress.v1';
export const APP = 'powerbi-learning-lab';
const DAY = 864e5, GAPS = [1, 2, 4];            // reviews fall 1, 3 and 7 days after passing
export const PLAN_VERSION = 1;
export const emptyPlan = () => ({ v: PLAN_VERSION, mode: null, day: null, report: null });
const blankRec = () => ({ step: 0, tries: [], drafts: {}, variant: 0, assisted: false });
export const emptyState = () => ({ app: APP, version: 1, lessons: {}, checkpoints: {}, projects: {}, bookmarks: [], reviews: {}, interview: {}, assessments: [], drills: {}, settings: { theme: 'auto' }, last: null, days: {}, plan: emptyPlan(), studio: emptyStudio(), arena: emptyArena() });

export class Store {
  constructor(storage, now = () => Date.now()) { this.storage = storage; this.now = now; this.ok = true; this.listeners = new Set(); this.state = emptyState(); this.load(); }
  load() {
    try { const raw = this.storage && this.storage.getItem(KEY); if (!this.storage) throw new Error('no storage'); if (raw) { const r = validateImport(JSON.parse(raw)); if (r.ok) { this.state = r.state; if (r.notes.length) { this.storage.setItem(KEY + '.unreadable', raw); this.notes = r.notes; } } else { this.storage.setItem(KEY + '.unreadable', raw); this.recovered = true; } } }
    catch (e) { this.ok = !(!this.storage || /storage|security|denied|quota/i.test(String(e))); if (this.ok) { try { this.storage.setItem(KEY + '.unreadable', this.storage.getItem(KEY)); this.recovered = true; } catch { this.ok = false; } } }
    this.save();
  }
  save() { try { this.storage.setItem(KEY, JSON.stringify(this.state)); this.ok = true; } catch { this.ok = false; } this.listeners.forEach(f => f()); return this.ok; }
  onChange(f) { this.listeners.add(f); return () => this.listeners.delete(f); }
  rec(kind, id) { const b = this.state[kind]; if (!b[id]) b[id] = blankRec(); return b[id]; }
  peek(kind, id) { return this.state[kind][id] || blankRec(); }
  set(kind, id, patch) { Object.assign(this.rec(kind, id), patch); this.save(); }
  mark(kind, id, flag) { const r = this.rec(kind, id); if (!r[flag]) { r[flag] = this.now(); this.save(); } }
  unmark(kind, id, flag) { delete this.rec(kind, id)[flag]; this.save(); }
  draft(kind, id, key, value) { const r = this.rec(kind, id); if (value === undefined) return r.drafts[key]; r.drafts[key] = value; this.save(); }
  assist(kind, id) { const r = this.rec(kind, id); r.assisted = true; this.save(); }
  /** Record an attempt at the independent task. A pass only counts when no hint or answer was used on this version. */
  attempt(kind, id, ok) {
    const r = this.rec(kind, id); r.tries.push({ t: this.now(), ok, assisted: !!r.assisted, variant: r.variant }); if (r.tries.length > 50) r.tries = r.tries.slice(-50);
    const passed = ok && !r.assisted; if (passed && !r.passed) { r.passed = this.now(); if (kind === 'lessons') this.state.reviews[id] = { stage: 0, due: this.now() + GAPS[0] * DAY, history: [] }; }
    this.save(); return { passed, needsFresh: ok && !!r.assisted };
  }
  freshVariant(kind, id) { const r = this.rec(kind, id); r.variant += 1; r.assisted = false; for (const k of Object.keys(r.drafts)) if (k.startsWith('ind')) delete r.drafts[k]; this.save(); return r.variant; }
  due(at = this.now()) { return Object.entries(this.state.reviews).filter(([, r]) => r.stage < 3 && r.due <= at).sort((a, b) => a[1].due - b[1].due).map(([id]) => id); }
  review(id, ok) { const r = this.state.reviews[id]; if (!r) return; r.history.push({ t: this.now(), ok }); if (ok) { r.stage += 1; if (r.stage < 3) r.due = this.now() + GAPS[r.stage] * DAY; else r.done = this.now(); } else { r.stage = 0; r.due = this.now() + DAY; } this.save(); return r; }
  setPlan(patch) { Object.assign(this.state.plan, patch); this.save(); }
  toggleBookmark(id) { const b = this.state.bookmarks, i = b.indexOf(id); i < 0 ? b.push(id) : b.splice(i, 1); this.save(); return i < 0; }
  export() { return JSON.stringify({ ...this.state, exportedAt: new Date(this.now()).toISOString() }, null, 1); }
  replace(state) { this.state = state; this.save(); }
  reset() { this.state = emptyState(); this.save(); }
}

const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
/** Validate untrusted JSON before it can replace progress. Unknown lesson ids are kept so content updates never erase history. */
export function validateImport(x) {
  const errors = [], notes = [];
  if (!isObj(x)) return { ok: false, errors: ['The file does not contain a progress object.'], notes };
  if (x.app !== APP) errors.push('This file was not exported from Power BI Learning Lab.');
  if (x.version !== 1) errors.push(`Unsupported progress version: ${x.version}.`);
  for (const k of ['lessons', 'checkpoints', 'projects', 'reviews']) if (!isObj(x[k])) errors.push(`The "${k}" section is missing or damaged.`);
  if (!Array.isArray(x.bookmarks)) errors.push('The "bookmarks" section is missing or damaged.');
  if (errors.length) return { ok: false, errors, notes };
  const s = emptyState(); const safe = o => Object.fromEntries(Object.entries(o).filter(([k, v]) => /^[\w:-]{1,60}$/.test(k) && k !== '__proto__' && isObj(v)));
  const ts = v => typeof v === 'number' && v > 0 ? v : undefined;
  // The 10-minute plan came later than version 1 of this format. A file without it is an older backup, not a damaged one.
  let days = {}; if (x.days !== undefined) { if (isObj(x.days)) days = x.days; else notes.push('The daily steps in this file were damaged, so they start again. Lessons are not affected.'); }
  for (const [k, src] of [['lessons', x.lessons], ['checkpoints', x.checkpoints], ['projects', x.projects], ['days', days]]) for (const [id, r] of Object.entries(safe(src))) {
    const o = Object.assign(blankRec(), { step: Number.isInteger(r.step) && r.step >= 0 ? r.step : 0, variant: Number.isInteger(r.variant) && r.variant >= 0 ? r.variant : 0, assisted: !!r.assisted, drafts: isObj(r.drafts) ? r.drafts : {}, tries: Array.isArray(r.tries) ? r.tries.filter(isObj).slice(-50) : [] });
    for (const f of ['viewed', 'practiced', 'passed', 'desktop', 'completed', 'saved']) if (ts(r[f])) o[f] = r[f]; if (Number.isInteger(r.predict)) o.predict = r.predict; s[k][id] = o;
  }
  for (const [id, r] of Object.entries(safe(x.reviews))) if (Number.isInteger(r.stage) && ts(r.due)) s.reviews[id] = { stage: Math.min(3, Math.max(0, r.stage)), due: r.due, history: Array.isArray(r.history) ? r.history.filter(isObj) : [], ...(ts(r.done) ? { done: r.done } : {}) };
  s.bookmarks = [...new Set(x.bookmarks.filter(b => typeof b === 'string' && b.length < 60))];
  if (isObj(x.interview)) s.interview = Object.fromEntries(Object.entries(x.interview).filter(([k, v]) => /^[\w:-]{1,60}$/.test(k) && typeof v === 'number'));
  if (isObj(x.drills)) s.drills = safe(x.drills);
  if (Array.isArray(x.assessments)) s.assessments = x.assessments.filter(a => isObj(a) && typeof a.score === 'number' && typeof a.total === 'number').slice(-20);
  if (isObj(x.settings) && ['auto', 'light', 'dark'].includes(x.settings.theme)) s.settings.theme = x.settings.theme; if (isObj(x.settings) && ['auto', 'reduce'].includes(x.settings.motion)) s.settings.motion = x.settings.motion;
  if (typeof x.last === 'string' && /^#\/[\w\/-]*$/.test(x.last)) s.last = x.last;
  if (x.plan !== undefined && x.plan !== null) {
    if (!isObj(x.plan) || x.plan.v !== PLAN_VERSION) notes.push('The 10-minute plan in this file has a format that this version cannot read, so the plan starts again. Lessons are not affected.');
    else { const p = s.plan; if (['daily', 'full'].includes(x.plan.mode)) p.mode = x.plan.mode; if (/^d(0[1-9]|1\d|20)$/.test(x.plan.day)) p.day = x.plan.day; if (x.plan.report != null) { const r = cleanReport(x.plan.report); if (r) p.report = r; else notes.push('The saved report draft could not be read, so it starts again.'); } }
  }
  if (x.studio !== undefined) { if (!isObj(x.studio) || x.studio.v !== 1) notes.push('The Studio practice in this file has a format that this version cannot read, so it starts again. Your report and lessons are not affected.'); s.studio = cleanStudio(x.studio); }
  if (x.arena !== undefined) { if (!isObj(x.arena) || x.arena.v !== ARENA_VERSION) notes.push('The daily questions in this file have a format that this version cannot read, so they start again. Lessons are not affected.'); s.arena = cleanArena(x.arena); }
  return { ok: true, errors: [], notes, state: s };
}
