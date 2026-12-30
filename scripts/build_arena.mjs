// Writes content/arena/data.js from the queries in content/arena/queries.js. Run it after a change of the datasets.
import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
import { QUERIES } from '../content/arena/queries.js'; import { plant, inventory, visual } from '../tests/plant-node.mjs';
const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const label = k => typeof k === 'number' && k > 1e5 ? MN[k % 100 - 1] : k;
const days = ([a, b]) => { const out = []; for (let t = Date.parse(a); t <= Date.parse(b); t += 864e5) out.push(new Date(t).toISOString().slice(0, 10)); return out; };
export function compute() {
  const P = plant(), I = inventory(), out = {};
  for (const [id, q] of Object.entries(QUERIES)) {
    const M = q.model === 'inventory' ? I : P, base = q.dates ? { 'Calendar[Date]': days(q.dates) } : q.filters, d = { labels: [], values: {} };
    const run = (filters, name) => { const r = visual(M, { by: [q.by], measures: q.measures, filters }); d.labels = r.rows.map(x => label(x.keys[0])); q.measures.forEach((m, j) => { d.values[name || m] = r.rows.map(x => +x.values[j].toFixed(6)); }); };
    if (q.split) for (const x of visual(M, { by: [q.split], measures: q.measures, filters: base }).rows) run({ ...base, [q.split]: [x.keys[0]] }, x.keys[0]); else run(base);
    out[id] = d;
  }
  return out;
}
export const fileText = () => `// Written by scripts/build_arena.mjs. Do not edit by hand.\nexport const DATA = {\n${Object.entries(compute()).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join('\n')}\n};\n`;
if (import.meta.url === pathToFileURL(process.argv[1]).href) { fs.writeFileSync(new URL('../content/arena/data.js', import.meta.url), fileText()); console.log('content/arena/data.js written'); }
