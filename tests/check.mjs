// Clicks through the site like a visitor. Usage: node tests/check.mjs <url> [outDir]
import puppeteer from 'puppeteer-core';
const [url, out] = process.argv.slice(2);
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const ok = (name, pass, info = '') => { if (!pass) failed++; console.log(pass ? 'PASS' : 'FAIL', name, info); };

async function run(label, viewport) {
  const page = await browser.newPage(), errors = [];
  await page.setViewport(viewport);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  // Never contact WhatsApp from a test: record the address instead.
  await page.evaluateOnNewDocument(() => { window.open = (u) => { window.__opened = u; return null; }; });
  await page.goto(`${url}?debug`, { waitUntil: 'load' });
  await wait(3500);
  const shot = (n) => out && page.screenshot({ path: `${out}/${label}_${n}.png` });
  const at = () => page.evaluate(() => document.documentElement.dataset.at);

  for (const id of ['kaam', 'baat', 'hunar', 'auzaar', 'kahani']) {
    if (viewport.isMobile) { await page.click('#menu-btn'); await wait(150); }
    await page.click(`#menu [data-go=${id}]`);
    await wait(1200);
    if (id === 'baat') await shot('flight');
    await page.waitForFunction(() => !document.documentElement.classList.contains('flying'), { timeout: 9000 });
    await wait(250);
    ok(`${label} menu -> ${id}`, (await at()) === id, await at());
  }
  const scrollTo = async (t) => { await page.evaluate((t) => { const s = document.querySelectorAll('.scene')[Math.floor(t)]; scrollTo(0, s.offsetTop + s.offsetHeight * (t % 1) + 1); }, t); await wait(1300); };

  await scrollTo(2.5);
  ok(`${label} room picker shows outside`, await page.$eval('#hub', (h) => h.classList.contains('on') && !h.inert));
  if (!viewport.isMobile) {
    const hit = await page.evaluate(() => { for (let y = 80; y < innerHeight - 200; y += 12) for (let x = 200; x < innerWidth - 200; x += 12) if (window.__site.journey.pick(x, y) === 'hunar') return [x, y]; });
    ok('a castle door can be hit with the mouse', !!hit);
    if (hit) { await page.mouse.click(...hit); await page.waitForFunction(() => !document.documentElement.classList.contains('flying'), { timeout: 9000 }); await wait(300); ok('clicking a castle door enters that room', (await at()) === 'hunar', await at()); }
  }

  await scrollTo(3.375);
  await page.click('.work.on .btn'); await wait(900);
  ok(`${label} reel dialog plays video`, await page.$eval('#work-dialog', (d) => d.open && !!d.querySelector('video')?.src));
  await shot('dialog');
  await page.keyboard.press('Escape'); await wait(200);
  ok(`${label} dialog closes and stops the video`, await page.$eval('#work-dialog', (d) => !d.open && !d.querySelector('video')));

  await scrollTo(5.0 + 0.78 / 7);
  await page.click('.card.near .front'); await wait(900);
  ok(`${label} card turns over`, await page.$eval('.card.turned .back', (b) => !b.inert));
  await shot('card');
  await page.click('.card.turned [data-service]');
  await page.waitForFunction(() => !document.documentElement.classList.contains('flying'), { timeout: 9000 }); await wait(400);
  ok(`${label} card fills the form service`, (await page.$eval('#f-service', (s) => s.value)) === 'Website design');

  await page.click('#form [type=submit]'); await wait(400);
  ok(`${label} empty form shows errors`, (await page.$$eval('.err', (e) => e.filter((x) => x.textContent).length)) === 3);
  ok(`${label} empty form opens nothing`, !(await page.evaluate(() => window.__opened)));
  await shot('errors');
  await page.type('#f-name', 'Test & Naam'); await page.type('#f-phone', '98765 43210'); await page.type('#f-msg', 'Mujhe ek 3D website chahiye? 100%');
  await page.evaluate(() => document.querySelector('input[value=Meeting]').click());
  ok(`${label} meeting asks for a time`, await page.$eval('.when', (w) => !w.hidden));
  await page.$eval('#f-when', (e) => { e.value = '2027-01-05T16:30'; });
  await page.click('#form [type=submit]'); await wait(1500);
  const u = new URL(await page.evaluate(() => window.__opened)), text = u.searchParams.get('text');
  ok(`${label} WhatsApp gets every detail`, u.host === 'wa.me' && u.pathname === '/917820826776' && ['Test & Naam', '98765 43210', 'Meeting', 'Website design', '2027', '100%'].every((s) => text.includes(s)), JSON.stringify(text));
  ok(`${label} submitted screen opens`, await page.$eval('#sent', (d) => d.open));
  await shot('sent');
  await page.click('#sent [data-close]'); await wait(300);

  await scrollTo(1.2);
  await page.click('#blob-btn'); await wait(500);
  await page.type('#guide-in', 'price kitna hai'); await page.keyboard.press('Enter'); await wait(300);
  ok(`${label} guide answers`, (await page.$eval('#guide-text', (e) => e.textContent)).startsWith('Price'));
  await shot('guide');
  await page.type('#guide-in', 'mujhe reel banwani hai'); await page.keyboard.press('Enter'); await wait(1300);
  await page.waitForFunction(() => !document.documentElement.classList.contains('flying'), { timeout: 9000 }); await wait(300);
  ok(`${label} guide takes you to a room`, (await at()) === 'hunar', await at());
  ok(`${label} no sideways scroll`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await scrollTo(0.1);
  const ms = await page.evaluate(() => new Promise((r) => { let n = 0, s; const f = (t) => { s ??= t; if (n++ === 90) r((t - s) / 90); else requestAnimationFrame(f); }; requestAnimationFrame(f); }));
  console.log('INFO', label, `${ms.toFixed(1)} ms per frame`, JSON.stringify(await page.evaluate(() => window.__site.journey.info)));
  ok(`${label} no errors`, !errors.length, errors.join(' | '));
  await page.close();
}
await run('desktop', { width: 1440, height: 900 });
await run('phone', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await browser.close();
console.log(failed ? `${failed} failed` : 'All passed');
process.exit(failed ? 1 : 0);
