// "Build a dashboard": overview, one page per stage, and all steps on one printable page.
import { h, clear, md, inline, code, dataTable, announce } from '../ui.js'; import { store } from '../state.js'; import { STAGES, FILES, PACK, CHECK, stageKey, dashProgress } from '../../content/dashboard.js'; import { MEASURES, daxText } from '../../content/measures.js'; import { diagram } from '../widgets/demos.js'; import { TOURS } from '../widgets/tours.js'; import { simTag } from '../widgets/labs.js'; import { renderTask } from '../tasks.js'; import { page } from '../widgets/dashboard.js'; import { plantDef, loadCsv } from '../plant.js';
export const DASH_ID = 'first-dashboard';
const ALL = Object.fromEntries(MEASURES.map(m => [m.name, m])), href = i => '#/build/' + (i + 1), hours = () => { const m = STAGES.reduce((a, s) => a + s.min, 0); return `${Math.floor(m / 60)} hours ${m % 60 ? m % 60 + ' minutes' : ''}`.trim(); };
const ticks = () => store.peek('projects', DASH_ID).drafts.ticks || {};
export const dashState = () => { const t = ticks(), p = dashProgress(t), i = STAGES.findIndex(s => !s.optional && !p.done.has(s.id)); return { ...p, started: p.steps > 0, next: i, href: i < 0 ? '#/build' : href(i) }; };
const setTicks = pairs => { const d = store.rec('projects', DASH_ID).drafts; d.ticks = { ...(d.ticks || {}), ...pairs }; store.save(); if (dashProgress(d.ticks).finished) store.mark('projects', DASH_ID, 'completed'); };
const bar = p => h('div', { cls: 'bar-p', role: 'img', 'aria-label': `${p.steps} of ${p.total} steps done` }, h('i', { style: { width: p.steps / p.total * 100 + '%' } }));
const packLink = cls => h('a', { cls, href: PACK, download: '' }, 'Download the file pack (.zip)');
const versus = () => diagram({ type: 'compare', sides: [{ t: 'Report', items: ['Built in Power BI Desktop', 'One or more pages', 'Has slicers and reacts to clicks', 'You make this in stages 2 to 11'] }, { t: 'Dashboard', items: ['Made in the Power BI web service', 'Always one page', 'Tiles that you pin from reports, no slicers', 'You make this in stage 12, if you want'] }], cap: 'Many people call both a dashboard. The page in this walkthrough is a report. It is complete and useful without stage 12.' });

/** A drawn map of the program. Marked areas are explained below it in the same order. */
function clickMap([screen, marks]) {
  const T = TOURS[screen], on = T.spots.filter(s => marks[s.a]); return h('figure', { cls: 'where' }, h('figcaption', null, h('strong', null, 'Where to click'), ' ', simTag('Simplified drawing, not a screenshot')),
    h('div', { cls: 'mapbox', tabindex: 0, role: 'region', 'aria-label': 'Drawing: where to click' }, h('div', { cls: 'tour ' + screen, role: 'img', 'aria-label': `${T.title}. Marked: ${on.map(s => s.n).join(', ')}`, style: { gridTemplateAreas: T.areas, gridTemplateColumns: T.cols } }, T.spots.map(s => { const n = on.indexOf(s) + 1; return h('div', { cls: 'spot' + (s.big ? ' big' : '') + (n ? ' on' : ''), style: { gridArea: s.a } }, n ? h('span', { cls: 'num' }, n) : null, h('span', null, s.n)); }))),
    h('ol', { cls: 'keys' }, on.map(s => h('li', null, h('strong', null, s.n + '. '), marks[s.a]))));
}
const WIRE = [['Heading and main message', 8], ['Slicer: Year', 2], ['Slicer: Line', 2], ['Four cards: units, defect rate, downtime, availability', 12], ['Line chart: defect rate by month', 12], ['Bar chart: downtime by line', 6], ['Bar chart: defect rate by shift', 6]];
const wire = () => h('figure', { cls: 'dia' }, h('figcaption', null, h('strong', null, 'The plan for your page')), h('div', { cls: 'wire' }, WIRE.map(([t, n]) => h('div', { style: { gridColumn: 'span ' + n } }, t))));
const formula = n => code(daxText(ALL[n]), 'dax');
const filesTable = () => h('div', null, h('p', null, packLink('btn primary')), h('details', { cls: 'src' }, h('summary', null, 'What is in the pack, and single files'), h('ul', null, FILES.map(([f, , t]) => h('li', null, h('a', { href: 'datasets/' + f, download: '' }, f.split('/').pop()), ': ' + t)), h('li', null, h('a', { href: 'datasets/powerbi/plant-theme.json', download: '' }, 'plant-theme.json'), ': the colors')), h('p', { cls: 'small muted' }, 'The company and all data are invented.')));
const stepText = s => [h('span', { html: inline(s.do) }), s.see ? h('span', { cls: 'expect', html: inline(s.see) }) : null];

function extras(s, b) { // material that belongs to one stage only
  if (s.id === 'plan' || s.id === 'publish') b.append(h('h3', null, 'Report or dashboard?'), versus());
  if (s.id === 'prepare') b.append(filesTable());
  if (s.id === 'connect') b.append(diagram({ type: 'star', fact: { t: 'Production', k: 'LineID, ShiftID, Date' }, dims: [{ t: 'Line', k: 'LineID' }, { t: 'Shift', k: 'ShiftID' }, { t: 'Calendar', k: 'Date' }], cap: 'Your goal in this stage. The number 1 means that each ID appears once. The star means that it appears many times.' }));
  if (s.id === 'cards') b.append(wire());
}
async function preview(s, host) {
  if (s.id === 'clean') { const t = await loadCsv('core/production.csv'), cols = ['Date', 'LineID', 'ShiftID', 'ProducedUnits', 'DefectiveUnits', 'DowntimeMinutes']; host.append(h('h3', null, 'What the Production table looks like'), dataTable({ name: 'Production', columns: cols, rows: t.rows.slice(0, 5).map(r => cols.map(c => r[c])) }, { caption: 'First 5 rows, 6 of 11 columns', download: false })); return; }
  if (!s.show) return; const def = await plantDef(); host.append(h('h3', null, s.show.dashboard ? 'Your dashboard after this stage' : s.id === 'plan' ? 'The finished page' : 'Your page after this stage')); page(host, s.show, def);
}

function hub(el) {
  const p = dashState(); el.append(h('h1', { tabindex: -1 }, 'Build your first Power BI dashboard'), h('p', { cls: 'lede' }, 'From an empty file to a finished page, one click at a time. You need no experience, and you do not have to finish a lesson first.'),
    h('div', { cls: 'meta' }, h('span', null, `${STAGES.length} stages, about ${hours()}`), h('span', null, 'Free software and free data'), h('span', null, 'Stop at any time. Your ticks are saved.')),
    h('p', null, h('a', { cls: 'btn primary big', href: p.finished ? href(0) : p.href }, p.finished ? 'Open it again' : p.started ? `Continue: stage ${p.next + 1}` : 'Start with stage 1'), ' ', packLink('btn'), ' ', h('a', { cls: 'btn', href: '#/build/all' }, 'All steps on one page')),
    p.started ? h('div', null, h('p', { cls: 'muted' }, p.finished ? '✓ All steps done (your own confirmation).' : `${p.steps} of ${p.total} steps done`), bar(p)) : '',
    h('h2', null, 'The stages'), h('ol', { cls: 'les stages' }, STAGES.map((s, i) => { const n = s.steps.filter((_, k) => ticks()[stageKey(s, k)]).length; return h('li', null, h('a', { href: href(i) }, h('span', null, `${i + 1}. ${s.title}`, s.optional ? ' (optional)' : ''), h('span', { cls: 'st' }, `${s.min} min`), h('span', { cls: 'st' + (p.done.has(s.id) ? ' p' : '') }, p.done.has(s.id) ? '✓ Done' : n ? `${n} of ${s.steps.length}` : ''))); })),
    h('h2', { cls: 'gap' }, 'Report or dashboard?'), versus(),
    h('p', { cls: 'note' }, 'The click paths follow Microsoft\'s documentation of December 2026. The author did not run them in Power BI Desktop. Names of buttons can change with the monthly updates.')); return { title: 'Build a dashboard' };
}
function all(el) {
  el.append(h('p', { cls: 'crumbs' }, h('a', { href: '#/build' }, 'Build a dashboard'), ' / All steps'), h('h1', { tabindex: -1 }, 'All steps on one page'), h('p', { cls: 'lede' }, 'Print this page, or keep it open next to Power BI Desktop.'), h('p', { cls: 'row helpers' }, h('button', { type: 'button', cls: 'btn primary', onClick: () => print() }, 'Print'), packLink('btn')), h('div', { cls: 'pbody' }, STAGES.map((s, i) => h('section', { cls: 'allst' }, h('h2', null, `${i + 1}. ${s.title}`, s.optional ? ' (optional)' : ''), h('ol', { cls: 'dsteps' }, s.steps.map(x => h('li', null, stepText(x), x.code ? formula(x.code) : null))))))); return { title: 'All dashboard steps' };
}
export async function view(el, [arg]) {
  if (!arg) return hub(el); if (arg === 'all') return all(el); const i = /^\d+$/.test(arg) ? arg - 1 : -1, s = STAGES[i];
  if (!s) { el.append(h('h1', { tabindex: -1 }, 'That stage does not exist'), h('p', null, h('a', { href: '#/build' }, 'Open the list of stages'))); return { title: 'Not found' }; }
  store.mark('projects', DASH_ID, 'viewed'); const rail = h('nav', { cls: 'rail', 'aria-label': 'Stages' }), top = h('div', { cls: 'stagebar' }), b = h('section', { cls: 'stage' }), end = h('div', { role: 'status' }), boxes = [];
  const paint = () => { const p = dashProgress(ticks()); clear(rail).append(h('ol', null, STAGES.map((x, k) => h('li', null, h('a', { href: href(k), cls: p.done.has(x.id) ? 'seen' : null, 'aria-current': k === i ? 'step' : null }, `${k + 1}. ${x.title}`, p.done.has(x.id) ? h('span', { 'aria-label': 'done' }, ' ✓') : ''))))); clear(top).append(h('p', { cls: 'stepno' }, `Stage ${i + 1} of ${STAGES.length}`, h('span', { cls: 'muted' }, ` · about ${s.min} minutes · ${p.steps} of ${p.total} steps done`)), bar(p));
    clear(end); if (p.done.has(s.id)) end.append(h('div', { cls: 'fb good' }, h('strong', null, '✓ Stage done. '), p.finished ? 'You have a complete, checked page. Well done.' : STAGES[i + 1] ? 'Go on, or take a break here. Your place is saved.' : 'Open the list of stages to see what is left.')); };
  const go = (k, v) => { setTicks({ [stageKey(s, k)]: v }); paint(); };
  el.append(h('p', { cls: 'crumbs' }, h('a', { href: '#/build' }, 'Build a dashboard'), ` / Stage ${i + 1}`), h('h1', { tabindex: -1 }, s.title, s.optional ? ' (optional)' : ''), h('div', { cls: 'lesson' }, rail, h('div', { cls: 'body' }, top, b)));
  b.append(h('h2', null, 'Why this matters'), md(s.why)); extras(s, b); if (s.where) b.append(clickMap(s.where));
  if (s.id === 'check') b.append(h('h2', null, 'Number check'), renderTask(CHECK, { prefix: 'chk', drafts: { get: k => store.draft('projects', DASH_ID, k), set: (k, v) => store.draft('projects', DASH_ID, k, v) }, onResult: ok => { if (ok) { boxes[1].checked = true; go(1, true); } } }));
  b.append(h('h2', null, s.id === 'explain' ? 'Your 60-second talk' : 'Do it step by step'), h('p', { cls: 'small muted' }, 'Tick each step when it is done.'), h('ol', { cls: 'ticks' }, s.steps.map((x, k) => { const c = h('input', { type: 'checkbox', checked: !!ticks()[stageKey(s, k)], onChange: e => go(k, e.target.checked) }); boxes.push(c); return h('li', null, h('label', null, c, h('span', { cls: 'tn', 'aria-hidden': 'true' }, k + 1), h('span', null, stepText(x))), x.code ? formula(x.code) : null); })),
    h('p', { cls: 'helpers' }, h('button', { type: 'button', cls: 'btn small', onClick: () => { const on = !boxes.every(c => c.checked); boxes.forEach(c => { c.checked = on; }); setTicks(Object.fromEntries(s.steps.map((_, k) => [stageKey(s, k), on]))); paint(); announce(on ? 'All steps ticked' : 'All ticks removed'); } }, 'Tick or clear all steps')), end);
  if (s.fix.length) b.append(h('h2', null, 'If it looks different'), ...s.fix.map(([q, a]) => h('details', { cls: 'src' }, h('summary', { html: inline(q) }), h('p', { html: inline(a) }))));
  const pv = h('div', { cls: 'stagepv' }); s.id === 'plan' ? b.querySelector('.md').after(pv) : b.append(pv); // the first stage starts with the result
  if (s.id === 'explain') b.append(h('h2', null, 'Where to go next'), h('ul', { cls: 'tiles' }, [['#/lesson/m01-l1', 'Learn the ideas', 'The course explains every idea that you used here, from the first number to DAX.'], ['#/projects/manufacturing', 'Build a bigger report', 'A project with OEE, targets, more pages and drillthrough.'], ['#/interview', 'Practice for an interview', 'Questions and model answers, with a 90-second timer.']].map(([u, t, d]) => h('li', { cls: 'tile' }, h('h3', null, h('a', { href: u }, t)), h('p', null, d)))));
  if (s.sources.length) b.append(h('p', { cls: 'small muted' }, 'Microsoft Learn: ', s.sources.map((x, k) => [k ? ', ' : '', h('a', { href: x.u, target: '_blank', rel: 'noopener' }, x.t)])));
  b.append(h('div', { cls: 'navrow' }, i ? h('a', { cls: 'btn', href: href(i - 1) }, `Back: ${STAGES[i - 1].title}`) : h('a', { cls: 'btn', href: '#/build' }, 'All stages'), STAGES[i + 1] ? h('a', { cls: 'btn primary', href: href(i + 1) }, `Next: ${STAGES[i + 1].title}`) : h('a', { cls: 'btn primary', href: '#/build' }, 'All stages')));
  paint(); await preview(s, pv); return { title: `${s.title} | Build a dashboard` };
}
