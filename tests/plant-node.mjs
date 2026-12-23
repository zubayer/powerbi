// Loads the full models from disk for Node tests.
import fs from 'node:fs'; import { csvToTable } from '../src/engine/csv.js'; import { Model, visual } from '../src/engine/dax.js';
import { TABLES, RELS, MEASURES, INV_TABLES, INV_RELS, INV_MEASURES } from '../content/measures.js';
const load = f => csvToTable(fs.readFileSync(new URL('../datasets/' + f, import.meta.url), 'utf8'));
const mk = (t, r, m) => new Model({ tables: Object.fromEntries(Object.entries(t).map(([k, f]) => [k, load(f)])), relationships: r, measures: Object.fromEntries(m.map(x => [x.name, x.f])), dateTable: 'Calendar[Date]' });
export const plant = () => mk(TABLES, RELS, MEASURES), inventory = () => mk(INV_TABLES, INV_RELS, INV_MEASURES); export { visual };
