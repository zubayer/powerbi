// Small CSV reader/writer. Handles quotes, CRLF and embedded commas.
export function parseCSV(text) {
  const rows = []; let row = [], cell = '', q = false;
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
const NUM = /^-?\d+(\.\d+)?$/;
/** Convert a CSV string into {columns, rows:[{col:value}]}. Empty text becomes null (blank). */
export function csvToTable(text) {
  const [head, ...body] = parseCSV(text);
  // a column is numeric only when every non-empty cell is a number
  const numeric = head.map((_, i) => body.some(r => r[i]) && body.every(r => !r[i] || NUM.test(r[i])));
  return { columns: head, rows: body.map(r => Object.fromEntries(head.map((h, i) => [h, r[i] === '' || r[i] == null ? null : numeric[i] ? +r[i] : r[i]]))) };
}
export function toCSV(columns, rows) {
  const esc = v => { if (v == null) return ''; const s = String(v); return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  return [columns, ...rows.map(r => Array.isArray(r) ? r : columns.map(c => r[c]))].map(r => r.map(esc).join(',')).join('\r\n') + '\r\n';
}
