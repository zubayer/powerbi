// The page that the learner builds in "Build a dashboard". It grows stage by stage and uses the course engine, not Power BI.
import { h, clear, card, announce } from '../ui.js'; import { bars, lines } from '../charts.js'; import { visual, formatValue } from '../engine/dax.js'; import { slicerRow, simTag } from './labs.js'; import { asModel } from '../plant.js'; import { CARDS, V } from '../../content/dashboard.js'; import { MEASURES } from '../../content/measures.js';
const FMT = Object.fromEntries(MEASURES.map(m => [m.name, m.fmt])), YEAR = 'Calendar[Year]', LINE = 'Line[LineName]', SHIFT = 'Shift[ShiftName]', MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CH = { trend: ['Defect Rate by YearMonth', 'Defect rate by month'], down: ['Downtime Minutes by LineName', 'Downtime minutes by production line'], shift: ['Defect Rate by ShiftName', 'Defect rate by shift'] };
/** show: { cards, head, finding, charts, slicers, titles, year, dashboard, note } */
export function page(el, show, def) {
  const M = asModel(def), start = () => show.year ? { [YEAR]: [show.year] } : {}, live = !show.dashboard && show.slicers; let sl = start(), pick = {};
  const box = h('div', { cls: 'report' + (show.dashboard ? ' pinned' : '') }); el.append(box);
  const rows = (by, m, own) => { const f = { ...sl, ...pick }; if (own) { delete f[by]; if (sl[by]) f[by] = sl[by]; } return visual(M, { by: [by], measures: [m], filters: f }).rows.filter(r => r.keys[0] != null); };
  const title = k => CH[k][show.titles ? 1 : 0], none = k => h('figure', { cls: 'chart' }, h('figcaption', null, h('strong', null, title(k))), h('p', { cls: 'note' }, 'No data for this selection.'));
  const barOf = (k, by, m, sort) => { let d = rows(by, m, true); if (sort) d = d.sort((a, b) => b.values[0] - a.values[0]); const sel = pick[by]?.[0]; if (!d.length) return none(k);
    return bars({ title: title(k), data: d.map(r => ({ label: r.keys[0], value: r.values[0], sel: r.keys[0] === sel, hl: r.keys[0] === sel, dim: sel != null && r.keys[0] !== sel })), fmt: FMT[m], exact: true, w: 470, valueName: m, labelName: by.match(/\[(.+)\]/)[1], onPick: live ? x => { if (sel === x.label) delete pick[by]; else pick[by] = [x.label]; draw(); announce(sel === x.label ? 'Selection cleared' : `${x.label} selected. The page is filtered.`); requestAnimationFrame(() => [...box.querySelectorAll('.bar.pick')].find(g => g.getAttribute('aria-label').startsWith(x.label + ','))?.focus()); } : undefined }); };
  const chart = { trend: () => { const d = rows('Calendar[YearMonth]', 'Defect Rate').sort((a, b) => a.keys[0] - b.keys[0]); return d.length ? lines({ title: title('trend'), labels: d.map(r => { const s = String(r.keys[0]); return show.titles ? `${MON[s.slice(4) - 1]} ${s.slice(2, 4)}` : s; }), series: [{ name: 'Defect Rate', values: d.map(r => r.values[0]) }], fmt: '0.00%', min: 0, max: Math.max(...d.map(r => r.values[0])) < .04 ? .04 : undefined, w: 960, h: 210 }) : none('trend'); }, down: () => barOf('down', LINE, 'Downtime Minutes', true), shift: () => barOf('shift', SHIFT, 'Defect Rate', true) };
  function draw() {
    clear(box); const v = visual(M, { measures: CARDS, filters: { ...sl, ...pick }, total: true }).total, picked = Object.values(pick).map(x => x[0]);
    box.append(h('div', { cls: 'lab-h' }, h('strong', null, show.dashboard ? 'Dashboard: Plant overview' : 'Report page: Overview'), simTag('Browser preview, not Power BI')));
    if (show.head) box.append(h('h4', { cls: 'pg-title' }, 'Plant overview: output, quality and downtime'));
    if (show.finding) box.append(h('p', { cls: 'pg-find' }, `2025, all lines: the night shift has the highest defect rate (${V.y25.night}). Line 3 lost the most time (${V.y25.l3} minutes).`));
    if (live) box.append(slicerRow(M, [YEAR, LINE], sl, () => { pick = {}; draw(); }));
    box.append(h('div', { cls: 'cards' }, CARDS.map((m, i) => card(m, formatValue(v[i], FMT[m])))));
    if (show.charts) box.append(h('div', { cls: 'rgrid' }, show.charts.map(k => h('div', { cls: k === 'trend' ? 'full' : null }, chart[k]()))));
    if (live) box.append(h('div', { cls: 'row' }, h('button', { type: 'button', cls: 'btn small', onClick: () => { sl = start(); pick = {}; draw(); announce('Start view restored'); } }, 'Start view'), h('span', { cls: 'small muted' }, picked.length ? `Selected: ${picked.join(', ')}` : 'Select a bar to filter the page. Select it again to clear it.')));
    box.append(h('p', { cls: 'small muted' }, show.note || (show.dashboard ? 'Pinned tiles, 2025. A dashboard has no slicers. In Power BI, a click on a tile opens the report.' : live ? 'Compare these numbers with your page in Power BI Desktop.' : 'No filter yet: 2024 and 2025 together. Compare these numbers with your page in Power BI Desktop.')));
  }
  draw();
}
