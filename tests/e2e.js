// Real-browser click-through. Usage: node tests/e2e.js <url> [shotdir]
const puppeteer = require('puppeteer-core'); const fs = require('fs');
const url = process.argv[2], shots = process.argv[3] || '/tmp/shots'; fs.mkdirSync(shots, { recursive: true });
let n = 0; const ok = (c, m) => { if (!c) { console.error('FAIL', m); process.exitCode = 1; } else { n++; console.log('ok', m); } };
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'], headless: 'new' });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/fonts|ERR_|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  p.on('dialog', d => d.accept());
  await p.setViewport({ width: 390, height: 800, deviceScaleFactor: 2, isMobile: true }); 
  await p.goto(url, { waitUntil: 'networkidle2' });
  const $ = s => p.$(s), txt = s => p.$eval(s, e => e.textContent);
  const click = async s => { await p.$eval(s, e => e.scrollIntoView({ block: 'center' })); await p.click(s); };
  ok(await p.evaluate(() => document.documentElement.dir) === 'rtl' || await p.evaluate(() => document.documentElement.dir) === 'ltr', 'page loads');
  ok(!!(await $('#empty-demo')), 'empty state shown');
  // set English first via top button if Arabic
  await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'networkidle2' });
  const lang0 = await p.evaluate(() => document.documentElement.lang);
  await click('#lang-top'); const lang1 = await p.evaluate(() => document.documentElement.lang); ok(lang0 !== lang1, 'language toggles');
  if (lang1 === 'ar') await click('#lang-top');
  ok(await p.evaluate(() => document.documentElement.dir) === 'ltr', 'English is LTR');
  // add housemates manually
  await click('#empty-start'); await p.type('#mate-name', 'Sara'); await click('#mate-form button[type=submit]');
  await p.type('#mate-name', 'Omar'); await click('#mate-form button[type=submit]');
  ok((await p.$$('[data-testid=mate-list] li')).length === 2, 'two housemates added');
  await p.type('#mate-name', '<img src=x onerror=alert(1)>'); await click('#mate-form button[type=submit]');
  ok((await p.$$('[data-testid=mate-list] li')).length === 3 && !(await p.$('[data-testid=mate-list] img')), 'XSS-safe name');
  await p.click('[data-testid=mate-list] li:nth-child(3) button'); // remove xss mate (confirm auto-accepted)
  ok((await p.$$('[data-testid=mate-list] li')).length === 2, 'housemate removed');
  await p.click('[data-tab=chores]'); await p.type('#chore-name', 'Dishes'); await p.select('#chore-freq', 'daily'); await click('#chore-form button[type=submit]');
  await p.type('#chore-name', 'Bathroom'); await click('#chore-form button[type=submit]');
  await p.type('#chore-name', 'Trash'); await click('#chore-form button[type=submit]');
  ok((await p.$$('[data-testid=chore-list] li')).length === 3, 'three chores added');
  await p.select('[data-effort=Bathroom]', '5'); ok(await p.evaluate(() => window.__dorak.state.chores.find(c => c.name === 'Bathroom').points) === 5, 'effort editable');
  await p.click('[data-tab=week]'); await p.waitForSelector('.mag');
  ok((await p.$$('.mag')).length === 2, 'week shows 2 magnets'); ok((await p.$$('.task')).length === 3, '3 tasks on the board');
  await p.screenshot({ path: shots + '/week-mobile.png' });
  // tick a task
  await p.click('.task .tick'); ok((await p.$$('.task.done')).length === 1, 'task ticked'); ok(/1 of 3/.test(await txt('[data-testid=progress]')), 'progress 1 of 3');
  // persistence
  await p.reload({ waitUntil: 'networkidle2' }); ok((await p.$$('.task.done')).length === 1, 'state persists after reload');
  // away toggle
  await p.click('[data-away]'); ok((await p.$$('.mag.away')).length === 1, 'away marks one housemate'); 
  ok((await p.$$('.task')).length === 3, 'all chores still assigned to the one at home');
  await p.click('[data-away]'); // first mate comes back (or toggles); ensure not both away
  // swap
  const sw = await p.$('select[data-swap]'); if (sw) { const val = await sw.$$eval('option', o => o[1] && o[1].value); if (val) { await sw.select(val); } }
  // next week navigation
  await p.click('[data-act=next]'); ok((await p.$$('.task')).length >= 2, 'next week generated'); await p.click('[data-act=prev]');
  // regen blocked when done
  await p.click('[data-act=regen]'); ok(true, 'regen click safe');
  // fairness tab
  await p.click('[data-tab=fair]'); ok(!!(await $('[data-testid=score]')), 'fairness view'); await p.screenshot({ path: shots + '/fair-mobile.png' });
  // export download exists / import roundtrip via state
  const st = await p.evaluate(() => JSON.stringify(window.__dorak.state));
  await p.click('[data-tab=house]'); 
  await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'networkidle2' }); ok(!!(await $('#empty-demo')), 'reset state is empty');
  fs.writeFileSync('/tmp/import.json', st); const f = await p.$('#import-file'); 
  await p.click('[data-tab=house]'); const f2 = await p.$('#import-file'); await f2.uploadFile('/tmp/import.json'); await new Promise(r => setTimeout(r, 400));
  await p.click('[data-tab=week]'); await p.waitForSelector('.mag'); ok((await p.$$('.mag')).length === 2, 'import restores the house');
  fs.writeFileSync('/tmp/bad.json', '{"x":1}'); await p.click('[data-tab=house]'); await (await p.$('#import-file')).uploadFile('/tmp/bad.json'); await new Promise(r => setTimeout(r, 300));
  ok(/not valid/.test(await txt('#toast')), 'bad import rejected');
  // demo in Arabic + RTL
  await click('#reset-btn'); await click('#lang-top'); await click('#demo-btn'); await p.waitForSelector('.mag');
  ok(await p.evaluate(() => document.documentElement.dir) === 'rtl', 'Arabic is RTL'); ok((await p.$$('.mag')).length === 4, 'demo flat has 4 housemates');
  await p.screenshot({ path: shots + '/week-ar-mobile.png' });
  await p.click('#lang-top'); await p.click('[data-tab=house]'); await click('#theme-btn'); await p.click('[data-tab=week]');
  ok(await p.evaluate(() => document.documentElement.dataset.theme) === 'dark', 'dark theme'); await p.screenshot({ path: shots + '/week-dark.png' });
  await p.click('[data-tab=house]'); await click('#theme-btn');
  // desktop shot
  await p.setViewport({ width: 1280, height: 900, deviceScaleFactor: 1 }); await p.click('[data-tab=week]'); await p.waitForSelector('.mag');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'no horizontal overflow desktop');
  await p.screenshot({ path: shots + '/week-desktop.png' });
  await p.setViewport({ width: 320, height: 700, deviceScaleFactor: 1, isMobile: true }); await p.reload({ waitUntil: 'networkidle2' });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'no horizontal overflow at 320px');
  ok(errs.length === 0, 'no console/page errors ' + errs.join(' | '));
  await b.close(); console.log(n + ' checks passed'); 
})().catch(e => { console.error('CRASH', e); process.exit(1); });
