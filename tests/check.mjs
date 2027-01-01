// Clicks through the site like a visitor. Usage: node tests/check.mjs <url> [outDir] [desktop|phone]
import puppeteer from 'puppeteer-core';
const [url, out, only] = process.argv.slice(2);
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

  const theme = () => page.evaluate(() => [document.documentElement.dataset.theme || 'dark', getComputedStyle(document.querySelector('#bar')).backgroundColor, document.querySelector('#theme-btn').ariaLabel].join(' '));
  const first = await theme();
  await page.click('#theme-btn'); await wait(300);
  const second = await theme();
  ok(`${label} toggle switches to light`, first.startsWith('dark') && second.startsWith('light') && first !== second, `${first} -> ${second}`);
  await page.reload({ waitUntil: 'load' }); await wait(3500);
  ok(`${label} theme is remembered after reload`, (await theme()) === second);
  await page.click('#theme-btn'); await wait(300);
  ok(`${label} toggle returns to dark`, (await theme()) === first);
  ok(`${label} logo loads`, await page.$eval('.brand img', (i) => i.naturalWidth > 0));

  for (const id of ['work', 'contact', 'skills', 'tools', 'about']) {
    if (viewport.isMobile) { await page.click('#menu-btn'); await wait(150); }
    await page.click(`#menu [data-go=${id}]`);
    await wait(1200);
    if (id === 'contact') await shot('flight');
    await page.waitForFunction(() => !document.documentElement.classList.contains('flying'), { timeout: 9000 });
    await wait(250);
    ok(`${label} menu -> ${id}`, (await at()) === id, await at());
  }
  const scrollTo = async (t) => { await page.evaluate((t) => { const s = document.querySelectorAll('.scene')[Math.floor(t)]; scrollTo(0, s.offsetTop + s.offsetHeight * (t % 1) + 1); }, t); await wait(1300); };

  await scrollTo(2.5);
  ok(`${label} room picker shows outside`, await page.$eval('#hub', (h) => h.classList.contains('on') && !h.inert));
  if (!viewport.isMobile) {
    const hit = await page.evaluate(() => { for (let y = 80; y < innerHeight - 200; y += 12) for (let x = 200; x < innerWidth - 200; x += 12) if (window.__site.journey.pick(x, y) === 'skills') return [x, y]; });
    ok('a castle door can be hit with the mouse', !!hit);
    if (hit) { await page.mouse.click(...hit); await page.waitForFunction(() => !document.documentElement.classList.contains('flying'), { timeout: 9000 }); await wait(300); ok('clicking a castle door enters that room', (await at()) === 'skills', await at()); }
  }

  const [reel, works] = await page.$$eval('.work', (w) => [w.findIndex((x) => x.textContent.includes('Play the reel')), w.length]);
  await scrollTo(3 + reel / (works + 1));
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
  await page.type('#f-name', 'Test & Name'); await page.type('#f-phone', '98765 43210'); await page.type('#f-msg', 'I need a 3D website? 100%');
  await page.evaluate(() => document.querySelector('input[value=Meeting]').click());
  ok(`${label} meeting asks for a time`, await page.$eval('.when', (w) => !w.hidden));
  await page.$eval('#f-when', (e) => { e.value = '2027-01-05T16:30'; });
  await page.click('#form [type=submit]'); await wait(1500);
  const u = new URL(await page.evaluate(() => window.__opened)), text = u.searchParams.get('text');
  ok(`${label} WhatsApp gets every detail`, u.host === 'wa.me' && u.pathname === '/917820826776' && ['Test & Name', '98765 43210', 'Meeting', 'Website design', '2027', '100%'].every((s) => text.includes(s)), JSON.stringify(text));
  ok(`${label} submitted screen opens`, await page.$eval('#sent', (d) => d.open));
  await shot('sent');
  await page.click('#sent [data-close]'); await wait(300);

  await scrollTo(1.2);
  await page.click('#guide-btn'); await wait(500);
  await page.type('#guide-in', 'how much does it cost'); await page.keyboard.press('Enter'); await wait(300);
  const lastAnswer = () => page.$eval('#guide-log p.guide:last-child', (e) => e.textContent);
  ok(`${label} guide answers`, (await lastAnswer()).includes('Prices are not listed'), await lastAnswer());
  await shot('guide');
  const landed = async () => { await wait(1300); await page.waitForFunction(() => !document.documentElement.classList.contains('flying'), { timeout: 9000 }); await wait(300); };
  const reopen = async () => { if (await page.$eval('#guide-box', (b) => b.hidden)) { await page.click('#guide-btn'); await wait(300); } };
  const askGuide = async (q) => { await reopen(); await page.type('#guide-in', q); await page.keyboard.press('Enter'); await wait(300); };
  const press = (text) => page.evaluate((t) => [...document.querySelectorAll('#guide-next > *')].find((b) => b.textContent === t).click(), text);
  await askGuide('Tell me a joke'); const j1 = await lastAnswer(); await press('Another joke'); await wait(200);
  ok(`${label} guide tells a different joke next`, j1 !== (await lastAnswer()));
  await askGuide('who won the cricket match');
  ok(`${label} guide keeps to the portfolio`, (await lastAnswer()).includes('castle walls'));
  await shot('guide_chat');
  await askGuide('take me to the skills room'); await landed();
  ok(`${label} guide takes you to a room`, (await at()) === 'skills', await at());
  await askGuide('open orbit audit'); await wait(1000);
  ok(`${label} guide opens a project`, await page.$eval('#work-dialog', (d) => d.open && d.querySelector('h2').textContent === 'Orbit Audit'));
  await page.keyboard.press('Escape'); await wait(300);
  await askGuide('light theme'); ok(`${label} guide changes the theme`, (await page.evaluate(() => document.documentElement.dataset.theme)) === 'light'); await askGuide('dark theme');
  await askGuide('give me a tour'); await landed();
  ok(`${label} tour starts in About`, (await at()) === 'about', await at());
  await shot('tour');
  await press('Next room'); await landed();
  ok(`${label} tour goes on to Work`, (await at()) === 'work', await at());
  await press('End the tour'); await wait(200);
  await askGuide('can i book a meeting'); await press('Book a meeting'); await landed();
  ok(`${label} guide opens the form with Meeting picked`, (await at()) === 'contact' && await page.$eval('#form', (f) => f.elements.kind.value === 'Meeting' && !f.querySelector('.when').hidden));
  ok(`${label} no sideways scroll`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await scrollTo(0.1);
  const ms = await page.evaluate(() => new Promise((r) => { let n = 0, s; const f = (t) => { s ??= t; if (n++ === 90) r((t - s) / 90); else requestAnimationFrame(f); }; requestAnimationFrame(f); }));
  console.log('INFO', label, `${ms.toFixed(1)} ms per frame`, JSON.stringify(await page.evaluate(() => window.__site.journey.info)));
  ok(`${label} no errors`, !errors.length, errors.join(' | '));
  await page.close();
}
if (only !== 'phone') await run('desktop', { width: 1440, height: 900 });
if (only !== 'desktop') await run('phone', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await browser.close();
console.log(failed ? `${failed} failed` : 'All passed');
process.exit(failed ? 1 : 0);
