// Shell and hash router. Hash routes keep the lab working from any folder on any static host.
import { h, clear, openTerm, announce } from './ui.js';
import { store } from './state.js';
import * as home from './views/home.js';
import * as lesson from './views/lesson.js';
import * as practice from './views/practice.js';
import * as projects from './views/projects.js';
import * as build from './views/build.js';
import * as review from './views/review.js';
import * as reference from './views/reference.js';
import * as career from './views/career.js';
import * as daily from './views/daily.js';
import * as report from './views/report.js';
import * as progress from './views/progress.js';
import * as studio from './views/studio.js';
import * as hands from './views/hands.js';
import * as service from './views/service.js';
import * as challenge from './views/challenge.js';
import * as arena from './views/arena.js';
import * as screens from './views/screens.js';

const ROUTES = { '': home.home, learn: home.path, daily: daily.view, report: report.view, studio: studio.view, hands: hands.view, service: service.view, challenge: challenge.view, lesson: lesson.lesson, checkpoint: lesson.checkpoint, build: build.view, practice: practice.view, arena: arena.view, screens: screens.view, projects: projects.view, review: review.view, glossary: reference.glossary, library: reference.library, interview: career.interview, assessment: career.assessment, progress: progress.view, about: progress.about };
const NAV = [['learn', 'Learn', ['', 'learn', 'daily', 'lesson', 'checkpoint', 'build', 'glossary', 'library']], ['practice', 'Practice', ['practice', 'arena', 'screens', 'studio', 'hands', 'service']], ['projects', 'Projects', ['projects', 'report', 'challenge']], ['review', 'Review', ['review', 'interview', 'assessment', 'progress']]];
const app = document.getElementById('app'); clear(app);
const nav = h('nav', { 'aria-label': 'Main' }, NAV.map(([k, t]) => h('a', { href: '#/' + k, 'data-k': k }, t)));
const theme = () => document.documentElement.dataset.theme;
const tb = h('button', { type: 'button', cls: 'btn small', onClick: () => { const t = theme() === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; store.state.settings.theme = t; store.save(); paintTheme(); } });
const paintTheme = () => { tb.textContent = theme() === 'dark' ? 'Light theme' : 'Dark theme'; }; paintTheme();
const q = h('input', { type: 'search', placeholder: 'Search lessons and terms', 'aria-label': 'Search lessons and terms' });
const search = h('form', { role: 'search', onSubmit: e => { e.preventDefault(); location.hash = '#/glossary/search/' + encodeURIComponent(q.value.trim()); } }, q);
const logo = h('span', { html: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 26h22" stroke="#b5c6d4" stroke-width="2.4" stroke-linecap="round"/><rect x="8" y="16" width="4" height="7" rx="1" fill="#5aa5e6"/><rect x="14" y="11" width="4" height="12" rx="1" fill="#5aa5e6"/><rect x="20" y="5" width="4" height="18" rx="1" fill="#e59a34"/></svg>', style: { display: 'flex' } });
const banner = h('div', { cls: 'banner', role: 'alert', hidden: true }), main = h('main', { id: 'main', tabindex: -1 });
app.append(h('header', { cls: 'top' }, h('div', { cls: 'top-in' }, h('a', { cls: 'brand', href: '#/' }, logo, 'Power BI Learning Lab'), nav, h('div', { cls: 'tools' }, search, tb))), banner, main,
  h('footer', null, h('div', null, h('a', { href: '#/daily' }, '10-minute plan'), h('a', { href: '#/arena' }, "Today's five"), h('a', { href: '#/arena/bank' }, 'Question bank'), h('a', { href: '#/screens' }, 'Picture guide'), h('a', { href: '#/build' }, 'Build a dashboard'), h('a', { href: '#/studio' }, 'Report Studio'), h('a', { href: '#/service' }, 'Practice workspace'), h('a', { href: '#/progress' }, 'Progress and backup'), h('a', { href: '#/library' }, 'Downloads and code library'), h('a', { href: '#/glossary' }, 'Glossary'), h('a', { href: '#/interview' }, 'Interview practice'), h('a', { href: '#/about' }, 'About, sources and limits'), h('span', null, 'Progress stays in this browser. Not affiliated with Microsoft.'))));
let wasOk = null;
function storageBanner() { if (store.ok === wasOk) return; wasOk = store.ok; clear(banner); banner.hidden = store.ok; if (!store.ok) banner.append(h('div', null, h('span', null, h('strong', null, 'Progress cannot be saved in this browser. '), 'You can keep working. Export a backup before you close the tab.'), h('button', { type: 'button', cls: 'btn small', onClick: () => progress.exportNow() }, 'Export progress'))); }
store.onChange(storageBanner); storageBanner();
if (store.recovered) { banner.hidden = false; banner.append(h('div', null, 'Saved progress could not be read. A copy was kept in browser storage, and a new record was started.')); }

if (store.notes) { banner.hidden = false; banner.append(h('div', null, store.notes.join(' '))); }

let cleanup = null, first = true, turn = 0;
async function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').map(x => { try { return decodeURIComponent(x); } catch { return x; } }), key = parts[0] || '', view = ROUTES[key]; if (location.hash === '#main') return main.focus();
  document.querySelector('.pop')?.remove(); if (cleanup) { cleanup(); cleanup = null; } clear(main); const mine = ++turn, host = h('div', { cls: 'view' }); main.append(host); // a slow page renders into its own box, so it can never mix with a newer page
  nav.querySelectorAll('a').forEach(a => { const on = NAV.find(n => n[0] === a.dataset.k)[2].includes(key); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  if (!view) { main.append(h('h1', null, 'That page does not exist'), h('p', null, 'The address may be old. ', h('a', { href: '#/learn' }, 'Open the learning path.'))); document.title = 'Not found | Power BI Learning Lab'; }
  else { try { const r = await view(host, parts.slice(1)); if (mine !== turn) { r?.cleanup?.(); return; } cleanup = r?.cleanup || null; document.title = `${r?.title || 'Learn'} | Power BI Learning Lab`; } catch (e) { if (mine !== turn) return; console.error(e); clear(main).append(h('h1', null, 'This page could not be shown'), h('p', null, e.message), h('p', null, 'Reload the page. Your saved progress is not affected.')); } }
  if (!first) { scrollTo(0, 0); main.focus({ preventScroll: true }); announce(document.title); } first = false;
}
document.addEventListener('click', e => { const b = e.target.closest?.('[data-term]'); if (b) { e.preventDefault(); openTerm(b.dataset.term, b); } });
addEventListener('hashchange', route); route();
