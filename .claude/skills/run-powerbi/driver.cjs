#!/usr/bin/env node
// Drives the Power BI Learning Lab in headless Chromium. Reads one command per line from stdin.
// Starts its own server on a free port, so it never collides with a running copy. Stops both at the end.
// Exit code 1 when a command fails or the page logs an error.
const { chromium } = require('playwright'), { spawn } = require('child_process'), net = require('net'), path = require('path'), fs = require('fs'), rl = require('readline');
const ROOT = path.resolve(__dirname, '../../..'), OUT = process.env.OUT || '/tmp/powerbi-shots', KEY = 'powerbi-learning-lab.progress.v1';
const freePort = () => new Promise(r => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });
(async () => {
  const port = await freePort(), base = `http://localhost:${port}/`, srv = spawn('python3', ['start.py', '--no-browser', '--port', port], { cwd: ROOT, stdio: 'ignore' }); let bad = 0, b;
  try {
    for (let i = 0; ; i++) { try { await fetch(base); break; } catch { if (i > 100) throw new Error('server did not start'); await new Promise(r => setTimeout(r, 100)); } }
    b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 900 } }); p.setDefaultTimeout(8000); fs.mkdirSync(OUT, { recursive: true });
    p.on('pageerror', e => { bad++; console.log('PAGE ERROR', e.message); }); p.on('console', m => { if (m.type() === 'error') { bad++; console.log('CONSOLE ERROR', m.text()); } });
    const settle = async () => { await p.waitForSelector('main h1'); await p.waitForLoadState('networkidle'); await p.waitForTimeout(150); };
    const by = t => p.locator('main, header').locator('a, button, summary').filter({ hasText: t }).first();
    const C = {
      nav: async r => { await p.goto(base + '#/' + (r || '')); await settle(); console.log(await p.title()); },
      click: async t => { await by(t).click(); await settle(); console.log(p.url().replace(base, '')); },
      bar: async t => { await p.locator(`.bar.pick[aria-label^="${t}"]`).first().click(); await settle(); },       // a chart bar, by label
      tick: async n => { await p.locator('.ticks input').nth(n - 1).click(); },                                     // step n of a dashboard stage
      fill: async a => { const [n, ...v] = a.split(' '); await p.locator('.task .part').nth(n - 1).locator('input, textarea').first().fill(v.join(' ')); },
      check: async n => { const s = p.locator('.task .part').nth(n - 1); await s.getByRole('button', { name: 'Check', exact: true }).click(); console.log(await s.locator('.fb').innerText()); },
      select: async a => { const [l, v] = a.split('='); await p.getByLabel(l.trim(), { exact: true }).first().selectOption(v.trim()); await settle(); },
      cards: async () => console.log(await p.locator('.kpi').evaluateAll(x => x.map(k => k.innerText.replace(/\n/g, ': ')).join(' | '))),
      text: async s => console.log(await p.locator(s || 'main').first().innerText()),
      eval: async js => console.log(JSON.stringify(await p.evaluate(js))),
      state: async () => console.log(await p.evaluate(k => localStorage.getItem(k), KEY)),
      reload: async () => { await p.reload(); await settle(); },
      width: async w => { await p.setViewportSize({ width: +w, height: 900 }); },
      theme: async () => { await p.getByRole('button', { name: /(Dark|Light) theme/ }).click(); },
      ss: async n => { const f = path.join(OUT, (n || 'page') + '.png'); await p.evaluate(() => scrollTo(0, 0)); await p.mouse.move(0, 0); await p.waitForTimeout(100); await p.screenshot({ path: f, fullPage: true }); console.log(f); },
    };
    for await (const l of rl.createInterface({ input: process.stdin })) { const s = l.trim(); if (!s || s.startsWith('#')) continue; const i = s.indexOf(' '), c = i < 0 ? s : s.slice(0, i), a = i < 0 ? '' : s.slice(i + 1).trim(); console.log('> ' + s); if (!C[c]) { bad++; console.log('unknown command. Use: ' + Object.keys(C).join(' ')); continue; } try { await C[c](a); } catch (e) { bad++; console.log('FAILED ' + e.message.split('\n')[0]); } }
  } finally { await b?.close(); srv.kill(); }
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e.message); process.exit(1); });
