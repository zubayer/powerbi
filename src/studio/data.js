// Loads a Studio dataset and builds its calculated model.
import { asModel } from '../plant.js'; import { loadReport } from '../report-values.js'; import { meta } from './sets.js'; export * from './sets.js';
const cache = new Map();
/** The dataset with its calculated model: {id, name, cats, cols, measures, def, m} */
export async function loadSet(id) { if (cache.has(id)) return cache.get(id); const x = meta(id); if (!x) throw new Error('This dataset does not exist.'); let def, m; if (id === 'plant') ({ def, m } = await loadReport()); else { def = x.def(); m = asModel(def); } const out = { ...x, def, m }; if (cache.size > 14) cache.delete([...cache.keys()].find(k => k !== 'plant')); cache.set(id, out); return out; }
