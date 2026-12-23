// Turns a Power Query case into a graded task part. `read` returns the CSV text, from fetch or from disk.
import { parseCSV } from './engine/csv.js'; import { runSteps, makeTable } from './engine/pq.js';
const raw = (name, text, ren = {}) => { const [hd, ...rows] = parseCSV(text); return { name, columns: hd.map(c => ren[c] || c), rows: rows.map(r => hd.map((_, i) => r[i] ?? '')) }; };
export async function pqPart(c, read) {
  const source = c.source || raw(c.title, await read(c.file)), queries = c.inline || await Promise.all((c.queries || []).map(async q => raw(q.name, await read(q.file), q.rename)));
  const mk = t => makeTable(t.columns, t.rows), names = Object.keys(c.types), cols = names.map(name => ({ name, type: c.types[name] })); let rows;
  if (c.target) rows = raw('', await read(c.target)).rows; else { const end = runSteps(mk(source), c.solution, { queries: Object.fromEntries(queries.map(t => [t.name, mk(t)])) }).at(-1); if (end.error) throw new Error(end.error); rows = end.table.rows.map(r => names.map(n => r[end.table.columns.findIndex(x => x.name === n)])); }
  return { type: 'pq', prompt: c.brief, source, queries, ops: c.ops, solution: c.solution, explain: c.explain, target: { columns: cols, rows }, title: c.title, sourceExpr: c.file ? `Csv.Document(File.Contents("C:\\PowerBI\\${c.file.replace('/', '\\')}"), [Delimiter = ",", Encoding = 65001])` : undefined };
}
