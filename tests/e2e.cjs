// Browser journeys. Usage: node tests/e2e.cjs [name filter]. Starts its own server and runs four tests at a time (JOBS=1 for one).
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const fs = require('fs'), path = require('path'), assert = require('assert/strict');
const ROOT = path.join(__dirname, '..'), PORT = +(process.env.PORT || 8199), U = `http://localhost:${PORT}/`, KEY = 'powerbi-learning-lab.progress.v1', only = process.argv[2]; const T = []; const test = (n, f) => T.push([n, f]);
const state = p => p.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY); const go = async (p, r) => { await p.goto(U + '#/' + r); await p.waitForSelector('main h1'); };
const ref = (p, id, n, kind = 'own') => p.evaluate(async ([id, n, kind]) => { const c = await import('/content/index.js'), g = await import('/src/grade.js'); const it = c.byId(id), t = kind === 'own' ? it.own(n) : it[kind]; return t.parts.map(x => ({ type: x.type, multi: x.multi, r: x.type === 'choice' ? [].concat(g.referenceResponse(x)).map(i => x.options[i].t) : g.referenceResponse(x) })); }, [id, n, kind]);
/** Answers a task through the visible controls for simple types, and through the reference answer editor for lab types. */
async function solve(p, id, n, kind, given) { const parts = given || await ref(p, id, n, kind); for (let i = 0; i < parts.length; i++) { const s = p.locator('.task .part').nth(i), x = parts[i];
  if (x.type === 'number') await s.locator('input').fill(x.r);
  else if (x.type === 'choice') for (const t of x.r) await s.locator('.opts label').filter({ hasText: strip(t) }).first().locator('input').check();
  else if (x.type === 'dax') await s.locator('textarea').fill(x.r);
  else if (x.type === 'match') for (let k = 0; k < x.r.length; k++) await s.locator('.match select').nth(k).selectOption(x.r[k]);
  else if (x.type === 'order') { for (let k = 0; k < x.r.length; k++) { for (;;) { const now = await s.locator('.order li > span:first-child').allTextContents(); const at = now.indexOf(strip(x.r[k])); assert.ok(at >= 0); if (at === k) break; await s.locator('.order li').nth(at).getByRole('button', { name: /Move up/ }).click(); } } }
  else if (x.type === 'visual') { await s.locator('.wells select').first().selectOption(x.r.axis || ''); await s.locator('.wells select').nth(1).selectOption(x.r.value); await s.locator('.seg button').filter({ hasText: { bar: 'Bar chart', column: 'Column chart', line: 'Line chart', card: 'Card', table: 'Table' }[x.r.type] }).click(); }
  else if (x.type === 'rows') for (const k of x.r) await s.locator('tbody input').nth(k).check();
  else if (x.type === 'model') for (const r of x.r) { await s.locator('.relform select').first().selectOption(r.from); await s.locator('.relform select').nth(1).selectOption(r.to); await s.getByRole('button', { name: 'Create relationship' }).click(); }
  else if (x.type === 'text') { await s.locator('textarea').fill(x.r.text); for (const c of await s.locator('.checks input').all()) await c.check(); }
  else if (x.type === 'pq') for (const st of x.r) { const f = s.locator('.addstep'); await f.locator('select').first().selectOption(st.op); const q = st.params;
    if (q.query) await f.getByLabel('Other query', { exact: true }).selectOption(q.query); if (q.operator) await f.getByLabel('Condition').selectOption(q.operator); if (q.agg) await f.getByLabel(/Operation|Aggregate/).selectOption(q.agg); if (q.column) await f.getByLabel('Column', { exact: true }).selectOption(q.column); if (q.type) await f.getByLabel('New type').selectOption(q.type); if (q.kind) await f.getByLabel('Join kind').selectOption(q.kind); if (q.rightColumn) await f.getByLabel('Key in the other query').selectOption(q.rightColumn); if (q.valueColumn && q.agg !== 'count') await f.getByLabel('Values column').selectOption(q.valueColumn);
    for (const c of q.columns || []) await f.getByLabel(c, { exact: true }).check(); if (q.find !== undefined) await f.getByLabel('Value to find').fill(String(q.find)); if (q.with !== undefined) await f.getByLabel(/Replace with/).fill(String(q.with)); if (q.value !== undefined && !String(q.operator).includes('null')) await f.getByLabel('Value', { exact: true }).fill(String(q.value)); if (q.newName) await f.getByLabel('New name').fill(q.newName);
    await f.getByRole('button', { name: 'Add step' }).click(); }
  await s.getByRole('button', { name: 'Check', exact: true }).click(); const fb = await s.locator(':scope > .fb').innerText(); assert.ok(fb.includes('Correct'), `${id} v${n} part ${i + 1} ${x.type}: ${fb}`); } }
const strip = s => s.replace(/\*\*|«|»/g, '').replace(/\[\[([^\]|]+)(\|([^\]]+))?\]\]/g, (_, a, b, c) => c || a);

test('first visit: decide, start, learn and pass lesson 1', async p => {
  await go(p, ''); await p.getByRole('button', { name: 'Shift B' }).click(); assert.match(await p.locator('.case .fb').innerText(), /higher count/); await p.getByRole('link', { name: 'Start the first lesson' }).click(); await p.waitForURL(/m01-l1/);
  assert.ok(!(await p.locator('main').innerText()).includes('DIVIDE'), 'no formula before the data'); await p.getByRole('button', { name: 'Shift B' }).click(); assert.match(await p.locator('.body .fb').innerText(), /higher count/);
  await p.getByRole('button', { name: /Next: Understand/ }).click(); await p.getByRole('button', { name: /Next: Explore/ }).click(); const kpi = async () => (await p.locator('.lab').first().locator('.kpi-v').allTextContents()).join('|');
  assert.equal(await kpi(), '1,000|23|2.3%'); const f = p.getByRole('group', { name: 'Shift filter' }); await f.getByRole('button', { name: 'A', exact: true }).click(); assert.equal(await kpi(), '100|5|5.0%'); await f.getByRole('button', { name: 'B', exact: true }).click(); assert.equal(await kpi(), '900|18|2.0%'); await f.getByRole('button', { name: 'C', exact: true }).click(); assert.equal(await kpi(), '0|0|(Blank)');
  await p.getByRole('button', { name: 'Guided practice' }).click(); const first = p.locator('.task .part').first(); await first.locator('input').fill('8'); await first.getByRole('button', { name: 'Check' }).click(); assert.match(await first.locator('.fb').innerText(), /That is the count/);
  await solve(p, 'm01-l1', 0, 'guided'); assert.ok((await state(p)).lessons['m01-l1'].practiced);
});
test('hint blocks the pass, fresh version passes, progress survives reload', async p => {
  await go(p, 'lesson/m01-l1/7'); await p.getByRole('button', { name: 'Hint' }).click(); await solve(p, 'm01-l1', 0); let s = await state(p); assert.ok(!s.lessons['m01-l1'].passed); await p.getByRole('button', { name: 'Try a fresh version' }).click(); assert.match(await p.locator('.body').innerText(), /Version 2/);
  await p.locator('.task textarea').fill('Defect Rate = DIVIDE( [Defective'); await p.goto(U + '#/lesson/m01-l1'); await p.reload(); await p.waitForSelector('.task textarea'); assert.equal(await p.locator('.task textarea').inputValue(), 'Defect Rate = DIVIDE( [Defective'); await solve(p, 'm01-l1', 1); s = await state(p); assert.ok(s.lessons['m01-l1'].passed); const due = s.reviews['m01-l1'].due - Date.now(); assert.ok(due > 86e6 && due < 87e6);
  await go(p, ''); assert.match(await p.locator('main').innerText(), /Welcome back/); assert.match(await p.locator('main').innerText(), /Next: Desktop, Service/);
});
test('showing the answer also requires a fresh version', async p => { await go(p, 'lesson/m01-l3/7'); await p.getByRole('button', { name: 'Show answer' }).click(); assert.ok(await p.locator('.solution').innerText()); await solve(p, 'm01-l3', 0); assert.ok(!(await state(p)).lessons['m01-l3'].passed); });
module.exports = { test, go, state, solve, ref, U, KEY, ROOT, assert, fs, path };
if (fs.existsSync(path.join(__dirname, 'e2e-more.cjs'))) require('./e2e-more.cjs');
if (require.main === module) (async () => {
  const srv = spawn('python3', ['start.py', '--no-browser', '--port', PORT], { cwd: ROOT, stdio: 'ignore' }); for (let i = 0; i < 100; i++) { try { await fetch(U); break; } catch { await new Promise(r => setTimeout(r, 100)); } } const b = await chromium.launch(); let ok = 0, bad = 0;
  const todo = T.filter(([n]) => !only || n.includes(only)), run = async ([n, f]) => { const c = await b.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true }), p = await c.newPage(), errs = []; p.setDefaultTimeout(10000); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text())); const t0 = Date.now();
    try { await f(p, c, b); assert.deepEqual(errs, [], 'console errors'); ok++; console.log(`ok   ${n} (${Date.now() - t0} ms)`); } catch (e) { bad++; console.log(`FAIL ${n}\n     ${String(e.message).split('\n').slice(0, 14).join('\n     ')}`); } await c.close(); };
  await Promise.all([...Array(+(process.env.JOBS || 4))].map(async () => { while (todo.length) await run(todo.shift()); }));
  await b.close(); srv.kill(); console.log(`${ok} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
})();
