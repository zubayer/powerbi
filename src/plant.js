// Loads the bundled CSV files once and builds the full practice models.
import { csvToTable } from './engine/csv.js';
import { Model } from './engine/dax.js';
import { TABLES, RELS, MEASURES, INV_TABLES, INV_RELS, INV_MEASURES } from '../content/measures.js';
const cache = new Map();
export const loadCsv = f => { if (!cache.has(f)) cache.set(f, fetch('datasets/' + f).then(r => { if (!r.ok) throw new Error(`Could not load ${f}. Is the local server running?`); return r.text(); }).then(t => csvToTable(t)).catch(e => { cache.delete(f); throw e; })); return cache.get(f); };
async function build(tables, relationships, measures) { const t = {}; await Promise.all(Object.entries(tables).map(async ([k, f]) => { t[k] = await loadCsv(f); })); const ordered = Object.fromEntries(Object.keys(tables).map(k => [k, t[k]])); return { tables: ordered, relationships, measures: Object.fromEntries(measures.map(m => [m.name, m.f])), dateTable: 'Calendar[Date]' }; }
let p, i; export const plantDef = () => p ||= build(TABLES, RELS, MEASURES); export const invDef = () => i ||= build(INV_TABLES, INV_RELS, INV_MEASURES);
export const asModel = d => new Model(d);
