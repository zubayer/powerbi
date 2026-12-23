// Writes files that are derived from content/: DAX scripts and the report theme. Run: node scripts/build_resources.mjs [--out DIR]
import fs from 'node:fs'; import path from 'node:path';
import { MEASURES, INV_MEASURES, quoted } from '../content/measures.js';
const i = process.argv.indexOf('--out'), out = i > 0 ? process.argv[i + 1] : new URL('../datasets/powerbi/', import.meta.url).pathname;
fs.mkdirSync(out, { recursive: true });
const write = (f, s) => fs.writeFileSync(path.join(out, f), s);
const script = (ms, title, evalText) => `// Power BI Learning Lab: ${title}\n// Paste this into DAX query view, choose Run, then choose "Update model with changes".\n// Table and column names must match the course model. The /// lines become measure descriptions.\n// Not executed in Power BI Desktop by the course author. Formulas were calculated with the course engine only.\nDEFINE\n${ms.map(m => `    /// ${m.note}\n    MEASURE '${m.table}'[${m.name}] =\n${quoted(m.f).split('\n').map(l => '        ' + l).join('\n')}`).join('\n\n')}\n\n${evalText}\n`;
write('plant_measures.dax', script(MEASURES, 'plant model measures', "EVALUATE\nSUMMARIZECOLUMNS(\n    'Line'[LineName],\n    \"Good Units\", [Good Units],\n    \"Downtime Minutes\", [Downtime Minutes],\n    \"OEE\", [OEE]\n)"));
write('inventory_measures.dax', script(INV_MEASURES, 'inventory and delivery model measures', "EVALUATE\nSUMMARIZECOLUMNS(\n    'Warehouse'[WarehouseName],\n    \"On Hand\", [On Hand],\n    \"On Time %\", [On Time %],\n    \"Late Lines\", [Late Lines]\n)"));
const ink = '#13212D', text = (size, w) => ({ fontSize: size, fontFace: w ? 'Segoe UI Semibold' : 'Segoe UI', color: ink });
write('plant-theme.json', JSON.stringify({ name: 'Learning Lab Plant', dataColors: ['#1F6FB5', '#D97706', '#0F9D7A', '#6B7C89', '#7A4FA3', '#A3341F'], background: '#FFFFFF', foreground: ink, tableAccent: '#1F6FB5', good: '#0F9D7A', neutral: '#6B7C89', bad: '#A3341F', textClasses: { callout: text(28, 1), title: text(14, 1), header: text(12, 1), label: text(12) } }, null, 2) + '\n');
console.log('Wrote resources to', out);
