// DOM helpers. All learner and content text goes through text nodes or the escaped mini-markdown renderer.
import { toCSV } from './engine/csv.js';
import { formatValue } from './engine/dax.js';
import { GLOSSARY } from '../content/glossary.js';

export function h(tag, props, ...kids) {
  const svg = ['svg', 'g', 'path', 'rect', 'line', 'circle', 'text', 'title', 'polyline', 'defs', 'marker', 'tspan'].includes(tag);
  const el = svg ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'html') el.innerHTML = v; else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (['value', 'checked', 'selected', 'disabled', 'open', 'indeterminate'].includes(k) && !svg) el[k] = v;
    else el.setAttribute(k === 'cls' ? 'class' : k, v === true ? '' : v);
  }
  add(el, kids); return el;
}
function add(el, kids) { for (const k of kids) { if (k == null || k === false) continue; if (Array.isArray(k)) add(el, k); else el.append(k instanceof Node ? k : document.createTextNode(String(k))); } }
export const clear = el => { while (el.firstChild) el.firstChild.remove(); return el; };
export const uid = (() => { let n = 0; return p => `${p || 'u'}${++n}`; })();
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export const esc = s => String(s).replace(/[&<>"]/g, c => ESC[c]);
export const termId = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const TERMS = new Map(GLOSSARY.map(g => [termId(g.term), g]));
export const getTerm = t => TERMS.get(termId(t));

/* mini-markdown: **bold**, *italic*, «code», [[term]] or [[term|label]], [text](url), lists, tables, ~~~ fences, ### headings, > notes */
export function inline(s) {
  const codes = []; s = esc(s).replace(/«([^»]*)»/g, (_, c) => { codes.push(`<code>${c}</code>`); return `\u0001${codes.length - 1}\u0002`; });
  s = s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, t, l) => TERMS.has(termId(t)) ? `<button type="button" class="term" data-term="${termId(t)}">${l || t}</button>` : (l || t))
    .replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+|#\/[^)\s]*|datasets\/[^)\s]+|projects\/[^)\s]+|solutions\/[^)\s]+)\)/g, (_, t, u) => `<a href="${u}"${u.startsWith('https') ? ' target="_blank" rel="noopener"' : u.startsWith('#') ? '' : ' download'}>${t}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  return s.replace(/\u0001(\d+)\u0002/g, (_, i) => codes[+i]);
}
export function md(src) {
  const root = h('div', { cls: 'md' }); if (!src) return root;
  const L = src.replace(/^\n+|\s+$/g, '').split('\n'); let i = 0;
  while (i < L.length) {
    const l = L[i].trim(); if (!l) { i++; continue; }
    if (l.startsWith('~~~')) { const lang = l.slice(3).trim(); const b = []; i++; while (i < L.length && !L[i].trim().startsWith('~~~')) b.push(L[i++]); i++; root.append(code(dedent(b), lang)); continue; }
    if (l.startsWith('### ')) { root.append(h('h4', { html: inline(l.slice(4)) })); i++; continue; }
    if (l.startsWith('> ')) { const b = []; while (i < L.length && L[i].trim().startsWith('> ')) b.push(L[i++].trim().slice(2)); root.append(h('div', { cls: 'note', html: inline(b.join(' ')) })); continue; }
    if (/^[-*] /.test(l) || /^\d+\. /.test(l)) { const ol = /^\d/.test(l), ul = h(ol ? 'ol' : 'ul'); while (i < L.length && (ol ? /^\s*\d+\. / : /^\s*[-*] /).test(L[i])) ul.append(h('li', { html: inline(L[i++].trim().replace(/^([-*]|\d+\.) /, '')) })); root.append(ul); continue; }
    if (l.startsWith('|')) { const b = []; while (i < L.length && L[i].trim().startsWith('|')) b.push(L[i++].trim().replace(/^\||\|$/g, '').split('|').map(x => x.trim())); const [hd, , ...rs] = b; root.append(h('div', { cls: 'tablewrap', tabindex: 0, role: 'region', 'aria-label': 'Table' }, h('table', { cls: 'data plain' }, h('thead', null, h('tr', null, hd.map(c => h('th', { scope: 'col', html: inline(c) })))), h('tbody', null, rs.map(r => h('tr', null, r.map(c => h('td', { html: inline(c) })))))))); continue; }
    const b = []; while (i < L.length && L[i].trim() && !/^(\s*([-*] |\d+\. |\||~~~|### |> ))/.test(L[i])) b.push(L[i++].trim()); root.append(h('p', { html: inline(b.join(' ')) }));
  }
  return root;
}
const dedent = b => { const n = Math.min(...b.filter(x => x.trim()).map(x => x.match(/^ */)[0].length)); return b.map(x => x.slice(n)).join('\n'); };
const DAXFN = /\b([A-Z][A-Z0-9.]+)(?=\s*\()/g;
export function highlight(src, lang) {
  if (lang !== 'dax' && lang !== 'm') return esc(src);
  return src.split(/(\/\/[^\n]*|"(?:[^"]|"")*")/).map((s, i) => i % 2 ? `<span class="${s.startsWith('//') ? 'c-com' : 'c-str'}">${esc(s)}</span>` : lang === 'dax' ? esc(s).replace(/(\[[^\]]+\])/g, '<span class="c-col">$1</span>').replace(DAXFN, '<span class="c-fn">$1</span>').replace(/\b(VAR|RETURN|DEFINE|MEASURE|EVALUATE|IN|ORDER BY)\b/g, '<span class="c-kw">$1</span>') : esc(s).replace(/\b(let|in|each|if|then|else|type|null)\b/g, '<span class="c-kw">$1</span>').replace(/\b((?:Table|List|Text|Csv|File|Date|Number|Record|JoinKind)\.\w+)/g, '<span class="c-fn">$1</span>')).join('');
}
export function code(src, lang = '', label) {
  return h('div', { cls: 'code' }, h('div', { cls: 'code-bar' }, h('span', null, label || { dax: 'DAX', m: 'Power Query M' }[lang] || lang || 'Text'), copyBtn(() => src)), h('pre', { tabindex: 0 }, h('code', { html: highlight(src, lang) })));
}
export function copyBtn(get, label = 'Copy') {
  const b = h('button', { type: 'button', cls: 'btn small ghost', onClick: async () => { const t = get(); let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch { const a = h('textarea', { style: { position: 'fixed', opacity: 0 } }); a.value = t; document.body.append(a); a.select(); try { ok = document.execCommand('copy'); } catch { ok = false; } a.remove(); } b.textContent = ok ? 'Copied' : 'Press Ctrl+C'; announce(ok ? 'Copied to clipboard' : 'Copy failed'); setTimeout(() => b.textContent = label, 1600); } }, label); return b;
}
export function saveFile(name, text, type = 'text/plain') { const u = URL.createObjectURL(new Blob([text], { type })); const a = h('a', { href: u, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); }

const isNum = v => typeof v === 'number';
export const show = (v, f) => v === null || v === undefined ? h('span', { cls: 'blank' }, 'blank') : f ? formatValue(v, f) : isNum(v) ? formatValue(v) : String(v);
/** t: {name, columns, rows, note, formats:{col:fmt}}; opts: {highlight(row,i), mark(row,col) for single cells, onRow, selected:Set, caption, max, download} */
export function dataTable(t, o = {}) {
  const cols = t.columns.map(c => typeof c === 'string' ? c : c.name), rows = t.rows.map(r => Array.isArray(r) ? r : cols.map(c => r[c]));
  const num = cols.map((_, j) => rows.some(r => isNum(r[j])) && rows.every(r => r[j] == null || isNum(r[j]) || typeof r[j] === 'object'));
  const lim = o.max && rows.length > o.max ? o.max : rows.length;
  const yr = c => /year|yearmonth|month ?number/i.test(c);
  const body = rows.slice(0, lim).map((r, i) => { const st = o.highlight ? o.highlight(r, i) : null; return h('tr', { cls: [st === true ? 'on' : st === false ? 'off' : '', o.selected?.has(i) ? 'sel' : ''].join(' ').trim() || null }, o.onRow ? h('td', { cls: 'pick' }, h('input', { type: 'checkbox', checked: o.selected?.has(i), 'aria-label': `Row ${i + 1}: ${r.join(', ')}`, onChange: e => o.onRow(i, e.target.checked) })) : null, r.map((v, j) => h('td', { cls: [num[j] ? 'n' : '', o.mark?.(i, cols[j]) ? 'mk' : ''].join(' ').trim() || null }, v && typeof v === 'object' ? h('span', { cls: 'cellerr', title: v.error }, 'Error') : yr(cols[j]) && isNum(v) ? String(v) : show(v, t.formats?.[cols[j]])))); });
  return h('figure', { cls: 'tbl' },
    (t.name || o.caption) && h('figcaption', null, h('strong', null, o.caption || t.name), h('span', { cls: 'muted' }, ` ${rows.length.toLocaleString('en-US')} row${rows.length === 1 ? '' : 's'}`), o.download !== false && t.name ? h('button', { type: 'button', cls: 'link', onClick: () => saveFile(`${termId(t.name)}.csv`, toCSV(cols, rows), 'text/csv') }, 'Download CSV') : null),
    h('div', { cls: 'tablewrap', tabindex: 0, role: 'region', 'aria-label': `${t.name || o.caption || 'Data'} table` }, h('table', { cls: 'data' }, h('thead', null, h('tr', null, o.onRow ? h('th', { scope: 'col' }, h('span', { cls: 'sr' }, 'Select')) : null, cols.map((c, j) => h('th', { scope: 'col', cls: num[j] ? 'n' : null }, String(c).replace(/([a-z])([A-Z])/g, '$1\u0000$2').split('\u0000').flatMap((x, k) => k ? [h('wbr'), x] : [x]))))), h('tbody', null, body))),
    lim < rows.length ? h('p', { cls: 'muted small' }, `Showing the first ${lim} rows.`) : null, t.note ? h('p', { cls: 'muted small', html: inline(t.note) }) : null);
}
export const select = (label, options, value, onChange, props = {}) => { const id = uid('s'); return h('div', { cls: 'field' }, h('label', { for: id }, label), h('select', { id, onChange: e => onChange(e.target.value), ...props }, options.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o]; return h('option', { value: v, selected: String(v) === String(value) }, t); }))); };
export const slider = (label, { min, max, step, value, fmt = x => x }, onInput) => { const id = uid('r'), out = h('output', { for: id }, fmt(value)); return h('div', { cls: 'field slider' }, h('label', { for: id }, label, ' ', out), h('input', { id, type: 'range', min, max, step, value, onInput: e => { out.textContent = fmt(+e.target.value); onInput(+e.target.value); } })); };
export const segmented = (label, options, value, onPick) => { const g = h('div', { cls: 'seg', role: 'group', 'aria-label': label }); const paint = v => { clear(g); options.forEach(o => { const [k, t] = Array.isArray(o) ? o : [o, o]; g.append(h('button', { type: 'button', 'aria-pressed': String(k === v), onClick: () => { paint(k); g.children[options.findIndex(x => (Array.isArray(x) ? x[0] : x) === k)].focus(); onPick(k); } }, t)); }); }; paint(value); return h('div', { cls: 'field' }, h('span', { cls: 'lbl' }, label), g); };
export const card = (label, value, sub) => h('div', { cls: 'kpi' }, h('div', { cls: 'kpi-l' }, label), h('div', { cls: 'kpi-v' }, value), sub ? h('div', { cls: 'kpi-s' }, sub) : null);
export const ERROR_KIND = { syntax: 'Syntax error', unsupported: 'Not supported in this lab', model: 'Formula error' };
export function feedback(el, r) { clear(el); el.className = 'fb ' + (r.ok ? 'good' : r.error ? 'err' : 'bad'); el.append(h('strong', null, r.ok ? '✓ Correct. ' : r.error ? `! ${ERROR_KIND[r.kind] || 'Formula error'}. ` : '✗ Not yet. '), h('span', { html: inline(r.msg.replace(/^Correct\.\s*/, '')) }), r.hint ? h('p', { html: inline(r.hint) }) : ''); }
export function announce(t) { const r = document.getElementById('live'); if (r) { r.textContent = ''; setTimeout(() => r.textContent = t, 30); } }
export function confirmDialog({ title, body, confirm = 'Continue', danger, typed }) {
  return new Promise(res => { const input = typed ? h('input', { type: 'text', autocomplete: 'off', 'aria-label': `Type ${typed} to confirm`, onInput: () => ok.disabled = input.value.trim().toUpperCase() !== typed }) : null; const ok = h('button', { type: 'button', cls: 'btn ' + (danger ? 'danger' : 'primary'), disabled: !!typed, onClick: () => close(true) }, confirm);
    const d = h('dialog', { 'aria-labelledby': 'dlg-t' }, h('h2', { id: 'dlg-t' }, title), typeof body === 'string' ? md(body) : body, input ? h('p', null, `Type ${typed} to confirm. `, input) : null, h('div', { cls: 'row end' }, h('button', { type: 'button', cls: 'btn', onClick: () => close(false) }, 'Cancel'), ok)); const prev = document.activeElement; const close = v => { d.close(); d.remove(); prev?.focus?.(); res(v); }; d.addEventListener('cancel', e => { e.preventDefault(); close(false); }); document.body.append(d); d.showModal(); });
}
export function openTerm(id, anchor) {
  document.querySelector('.pop')?.remove(); const g = TERMS.get(id); if (!g) return; const p = h('div', { cls: 'pop', role: 'dialog', 'aria-label': g.term, tabindex: -1 }, h('strong', null, g.term), h('p', { html: inline(g.def) }), g.ex ? h('p', { cls: 'muted', html: 'Example: ' + inline(g.ex) }) : null, h('div', { cls: 'row' }, h('a', { href: '#/glossary/' + id, onClick: () => p.remove() }, 'Open glossary'), h('button', { type: 'button', cls: 'link', onClick: () => { p.remove(); anchor.focus(); } }, 'Close')));
  document.body.append(p); const r = anchor.getBoundingClientRect(), w = Math.min(340, innerWidth - 24); p.style.width = w + 'px'; p.style.left = Math.max(12, Math.min(r.left + scrollX, scrollX + innerWidth - w - 12)) + 'px'; p.style.top = r.bottom + scrollY + 6 + 'px'; p.focus();
  const off = e => { if (e.type === 'keydown' ? e.key === 'Escape' : !p.contains(e.target)) { p.remove(); document.removeEventListener('keydown', off); document.removeEventListener('pointerdown', off); if (e.type === 'keydown') anchor.focus(); } }; document.addEventListener('keydown', off); document.addEventListener('pointerdown', off);
}
