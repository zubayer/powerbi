// Release check for any address of the lab. It reads pages and saves nothing outside its own temporary browser.
// Usage: node scripts/smoke.cjs                                      this folder, served under /powerbi/ (the CANDIDATE)
//        node scripts/smoke.cjs https://zubayer.github.io/powerbi/   the published site (PUBLIC), after a release
// Options: --any-version accepts another or a missing version label, for a look at an older release.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), args = process.argv.slice(2), any = args.includes('--any-version'), given = args.find(a => /^https?:/.test(a)), want = /VERSION = '([^']+)'/.exec(fs.readFileSync(path.join(ROOT, 'src/version.js'), 'utf8'))[1];
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.csv': 'text/csv' };
(async () => {
  let U = given, srv; if (U && !U.endsWith('/')) U += '/';
  if (!U) { srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(ROOT, u.replace(/^\/powerbi\//, '') || 'index.html'); if (!u.startsWith('/powerbi/') || !f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }); await new Promise(r => srv.listen(0, '127.0.0.1', r)); U = `http://127.0.0.1:${srv.address().port}/powerbi/`; }
  console.log(`${given ? 'PUBLIC' : 'CANDIDATE'} ${U}`); let bad = 0; const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 900 } }), errs = [], out = new Set(), origin = new URL(U).origin; p.setDefaultTimeout(15000); p.on('pageerror', e => errs.push(e.message)); p.on('response', r => r.status() >= 400 && errs.push(r.status() + ' ' + r.url())); p.on('request', r => { if (/^http/.test(r.url()) && new URL(r.url()).origin !== origin) out.add(r.url()); });
  const check = async (n, f) => { errs.length = 0; try { const r = await f(); if (errs.length) throw new Error(errs.join('; ')); console.log(`ok   ${n}${r ? ': ' + r : ''}`); } catch (e) { bad++; console.log(`FAIL ${n}: ${String(e.message).split('\n')[0]}`); } }, open = async (r, css = 'main h1') => { await p.goto(U + '#/' + r); await p.waitForSelector(css); }, has = async re => { const t = await p.locator('main').innerText(); if (!re.test(t)) throw new Error(`text ${re} is missing`); };
  await check('version label', async () => { await open('about'); const e = p.locator('[data-version]'), v = await e.count() ? await e.first().getAttribute('data-version') : 'none'; if (v !== want && !any) throw new Error(`shows ${v}, expected ${want}`); return v; });
  await check('home', async () => { await open(''); await has(/10-minute plan/); });
  await check('daily plan, Day 1', async () => { await open('daily/1'); await has(/Day 1|Session 1/); });
  await check('daily plan, Day 8', async () => { await open('daily/8'); await has(/Day 8|Session 8/); });
  await check('daily plan, Day 20', async () => { await open('daily/20'); await has(/Day 20|Session 20/); });
  await check('walkthrough', async () => { await open('build'); await has(/dashboard/i); await open('build/1'); });
  await check('report', async () => { await open('report'); await p.waitForSelector('.palette'); });
  if (!any) { await check('Report Studio', async () => { await open('studio', '.st-canvas'); if (!await p.locator('.hot').count()) throw new Error('no marked first step'); });
    await check('hands-on practice', async () => { await open('hands/8/2', '.st-live,.st-canvas'); });
    await check('practice workspace', async () => { await open('service'); await has(/not the Power BI Service/); });
    await check('final challenge', async () => { await open('challenge'); await has(/synthetic|invented/i); }); }
  if (!any) await check('daily five', async () => { await open('arena'); await has(/1 of 5/); await open('arena/bank'); await has(/90 questions/); });
  if (!any) await check('picture guide', async () => { await open('screens'); await has(/Nine chapters/); await open('screens/6/try', 'svg.k [data-part=pin]'); });
  await check('no outside requests', () => { if (out.size) throw new Error([...out].join(', ')); });
  await b.close(); srv?.close(); console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e.message); process.exit(2); });
