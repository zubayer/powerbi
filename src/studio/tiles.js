// Dashboard tiles as plain data: a fixed copy of a visual, or a link to a live report page. No page parts here.
import { resolve, layers, session } from './calc.js'; import { titleOf, pageOf } from './model.js';
/** A pinned visual keeps its type, fields, format and the filters of the moment. Later changes of the report do not reach it. */
export function tileOf(doc, S, v, id) { const p = pageOf(doc, v.id), list = layers(doc.data, doc, p, v, S || session()).list.map(l => ({ src: 'Filters when it was pinned', f: structuredClone(l.f) })), spec = structuredClone(v); spec.filters = {}; spec.ix = {}; delete spec.slot; return { id, title: titleOf(doc, v), data: doc.data, fmt: structuredClone(doc.fmt), spec, layers: list, page: p.id, vid: v.id, size: v.type === 'card' ? 's' : 'm' }; }
export const pageTile = (p, id) => ({ id, title: `Live page: ${p.name}`, live: true, page: p.id, size: 'l' });
export const docOf = t => ({ v: 1, data: t.data, fmt: t.fmt, filters: {}, pages: [{ id: 'p1', name: 'x', filters: {}, detail: '', visuals: [t.spec] }] });
export function tileValue(X, t) { const d = docOf(t), S = { picks: {}, drill: { p1: { from: 'p1', filters: t.layers } } }; return resolve(X, d, d.pages[0], t.spec, S); }
