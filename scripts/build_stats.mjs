// Writes content/stats/data.js: the real distributions and daily defect counts for module 13. Run it after a change of the datasets.
import fs from 'node:fs'; import { pathToFileURL } from 'node:url'; import { csvToTable } from '../src/engine/csv.js';
const load = f => csvToTable(fs.readFileSync(new URL('../datasets/core/' + f, import.meta.url), 'utf8')).rows;
export function compute() {
  const reason = Object.fromEntries(load('reasons.csv').map(r => [r.ReasonID, r.Reason])), stops = {}, rates = { seal: {}, cap: {} };
  for (const d of load('downtime.csv')) { const s = stops[reason[d.ReasonID]] ||= {}; s[d.DurationMinutes] = (s[d.DurationMinutes] || 0) + 1; }
  for (const r of load('production.csv')) { const k = r.LineID === 'L2' && r.Date.startsWith('2025') && { P5: 'seal', P3: 'cap' }[r.ProductID]; if (!k) continue; const d = rates[k][r.Date] ||= [0, 0]; d[0] += r.ProducedUnits; d[1] += r.DefectiveUnits; }
  return { STOPS: Object.fromEntries(Object.entries(stops).sort().map(([k, s]) => [k, Object.entries(s).map(([m, n]) => [+m, n])])), RATES: Object.fromEntries(Object.entries(rates).map(([k, d]) => [k, Object.entries(d).sort().map(([t, v]) => [t, ...v])])) };
}
export const fileText = () => { const { STOPS, RATES } = compute(), obj = o => Object.entries(o).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n'); return `// Written by scripts/build_stats.mjs. Do not edit by hand.\n// Minutes of a stop and number of stops, for each reason, 2024 and 2025.\nexport const STOPS = {\n${obj(STOPS)}\n};\n// Date, units and defective units on Line 2 in 2025: Seal Plate and Bearing Cap.\nexport const RATES = {\n${obj(RATES)}\n};\n`; };
if (import.meta.url === pathToFileURL(process.argv[1]).href) { fs.writeFileSync(new URL('../content/stats/data.js', import.meta.url), fileText()); console.log('content/stats/data.js written'); }
