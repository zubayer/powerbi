// A small drawing kit for the picture guide. Every screen is an original line drawing in SVG, never a copy of a Microsoft image.
// A scene collects shapes and named parts. render() shows it with numbers ("show") or as a picture that you click ("try").
import { h } from '../ui.js';
export const W = 960, H = 560;
export class Scene {
  constructor(alt) { this.alt = alt; this.nodes = []; this.parts = new Map(); }
  box(x, y, w, ht, cls = 'sf', r = 4) { this.nodes.push(h('rect', { x, y, width: w, height: ht, rx: r, class: 'k-' + cls })); return this; }
  text(x, y, s, cls = '', anchor) { this.nodes.push(h('text', { x, y, class: 'k-t ' + cls, 'text-anchor': anchor }, s)); return this; }
  path(d, cls = 'ic') { this.nodes.push(h('path', { d, class: 'k-' + cls })); return this; }
  icon(d, x, y, k = 1) { this.nodes.push(h('path', { d, class: 'k-ic', transform: `translate(${x} ${y}) scale(${k})` })); return this; }
  /** A named area that can be explained or selected. A later part lies above an earlier one. */
  part(id, name, what, x, y, w, ht) { this.parts.set(id, { id, name, what, x, y, w, h: ht }); return this; }
  btn(id, name, what, x, y, w, label = name, cls = 'btn') { this.box(x, y, w, 30, cls, 5).text(x + w / 2, y + 20, label, cls === 'pri' ? 'inv' : '', 'middle'); return id ? this.part(id, name, what, x, y, w, 30) : this; }
  check(x, y, on, round) { this.box(x, y, 16, 16, on ? 'pri' : 'sf', round ? 8 : 3); if (on) this.path(`M${x + 4} ${y + 8}l3 3 5-6`, 'tick'); return this; }
  bars(data, x, y, w, ht, { flip, one, id, what } = {}) {
    const max = Math.max(...data.map(d => d[1])), n = data.length;
    data.forEach(([k, v], i) => {
      if (flip) { const s = ht / n, len = (w - 90) * v / max, top = y + i * s + s * .18; this.box(x + 40, top, len, s * .64, 'bar', 2).text(x + 32, top + s * .32 + 5, k, 'sm', 'end').text(x + 48 + len, top + s * .32 + 5, String(v), 'sm'); if (id) this.part(id + k, `The bar of ${k}`, what(k, v), x, y + i * s, w, s); }
      else { const s = w / n, tall = (ht - 42) * v / max, bw = Math.min(s * .6, 90), at = x + i * s + (s - bw) / 2; this.box(at, y + ht - 20 - tall, bw, tall, 'bar', 2).text(at + bw / 2, y + ht - 26 - tall, String(v), 'sm', 'middle').text(at + bw / 2, y + ht - 4, one ? '' : k, 'sm', 'middle'); }
    }); return this;
  }
}
/** opts: mode show|try, hit (id of the right place), marks (ids with numbers), zoom, onPick(id, part), reveal */
export function render(sc, o) {
  const [x, y, w, ht] = o.close && o.zoom || [0, 0, W, H], show = o.mode === 'show', unit = w / W, svg = h('svg', { viewBox: `${x} ${y} ${w} ${ht}`, class: 'k', role: show ? 'img' : 'group', 'aria-label': (show ? '' : 'Practice screen. ') + sc.alt }, h('rect', { x: 0, y: 0, width: W, height: H, class: 'k-bg' }), h('g', { 'aria-hidden': 'true' }, sc.nodes));
  const ring = (p, cls) => h('rect', { x: p.x - 3, y: p.y - 3, width: p.w + 6, height: p.h + 6, rx: 6, class: cls });
  if (show) (o.marks || []).forEach((id, i) => {
    const p = sc.parts.get(id), r = 12 * Math.max(.75, unit), cx = Math.max(x + r + 2, Math.min(x + w - r - 2, p.x - 3 - r * .45)), cy = Math.max(y + r + 2, Math.min(y + ht - r - 2, p.y - 3 - r * .45));
    svg.append(h('g', { class: id === o.hit ? 'k-m hit' : 'k-m', 'data-mark': id }, ring(p, 'k-ring'), h('circle', { cx, cy, r }), h('text', { x: cx, y: cy + r * .4, 'text-anchor': 'middle', style: { fontSize: r * 1.15 + 'px' } }, i + 1)));
  });
  else for (const p of sc.parts.values()) { const go = () => o.onPick(p.id, p); svg.append(h('g', { class: 'k-hot', role: 'button', tabindex: 0, 'aria-label': p.name, 'data-part': p.id, onClick: go, onKeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } } }, ring(p, 'k-area'))); }
  if (o.reveal) svg.append(ring(sc.parts.get(o.hit), 'k-reveal'));
  return svg;
}
