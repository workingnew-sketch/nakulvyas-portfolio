// Things that only go wrong on a phone: swipes, turning the phone, little height. Usage: node tests/phone.mjs <url>
import puppeteer from 'puppeteer-core';
const url = process.argv[2], wait = (ms) => new Promise((r) => setTimeout(r, ms));
// Every phone gets its own browser, because a tab in the background stands still.
const launch = () => puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
let failed = 0; const ok = (name, pass, info = '') => { if (!pass) failed++; console.log(pass ? 'PASS' : 'FAIL', name, pass ? '' : info); };
const errors = [], phone = (width, height) => ({ width, height, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
async function open(w, h) {
  const p = await (await launch()).newPage(); p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await p.setViewport(phone(w, h)); await p.goto(`${url}?debug`); await p.waitForSelector('html.has-figure', { timeout: 30000 }); await wait(600); return p;
}
const t = (p) => p.evaluate(() => window.__site.progress());
const scrollTo = async (p, t, ms = 900) => { await p.evaluate((t) => { const s = document.querySelectorAll('.scene')[Math.floor(t)]; scrollTo(0, s.offsetTop + s.offsetHeight * (t % 1) + 1); }, t); await wait(ms); };
const offCentre = (p) => p.evaluate(() => { const c = document.querySelector('.card.near'); if (!c) return 999; const r = c.getBoundingClientRect(); return Math.round(Math.abs((r.left + r.right) / 2 - innerWidth / 2)); });
// What a visitor cannot fully see or press in this place.
const hidden = (p, selector) => p.$$eval(selector, (all) => all.filter((e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true })).filter((e) => {
  const r = e.getBoundingClientRect(), bar = document.querySelector('dialog[open]') || e.closest('#bar') ? 0 : document.querySelector('#bar').offsetHeight, x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2;
  const hit = document.elementFromPoint(x, y);
  return r.top < bar - 1 || r.bottom > innerHeight + 1 || r.left < -1 || r.right > innerWidth + 1 || (e.matches('a, button') && !e.contains(hit));
}).map((e) => e.textContent.trim().slice(0, 30)));

async function upright() {
  const p = await open(390, 844), cdp = await p.createCDPSession();
  const touch = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: y ? [{ x: 190, y }] : [] });
  const swipe = async () => { await touch('touchStart', 720); for (let y = 700; y >= 120; y -= 20) { await touch('touchMove', y); await wait(8); } await touch('touchEnd'); await wait(60); };
  const glow = () => p.evaluate(() => window.__site.journey.info.glow);
  await p.evaluate(() => window.__site.journey.setTheme('dark')); await wait(900); ok('the castle is lit in the dark theme', (await glow()) > 0.2, await glow());
  await p.evaluate(() => window.__site.journey.setTheme('light')); await wait(1500); ok('and not in the light theme', (await glow()) < 0.01, await glow());
  await p.evaluate(() => window.__site.journey.setTheme('dark'));
  await scrollTo(p, 5.3, 1600); ok('the nearest card stops in the middle', (await offCentre(p)) < 6, await offCentre(p));
  const y0 = await p.evaluate(() => scrollY); await swipe(); const y1 = await p.evaluate(() => scrollY);
  ok('a swipe moves the page', y1 - y0 > 450, y1 - y0); await wait(280); await swipe(); const y2 = await p.evaluate(() => scrollY);
  ok('the cards do not fight the next swipe', y2 - y1 > 500, y2 - y1); await wait(1300); ok('and settle again after it', (await offCentre(p)) < 6, await offCentre(p));
  await wait(600); const a = await t(p); await wait(700); ok('then nothing moves any more', Math.abs((await t(p)) - a) < 1e-4);
  await p.tap('.card.near .front'); await wait(900); ok('a turned card is fully on the screen', !(await hidden(p, '.card.turned .back :is(h3, li, button)')).length, (await hidden(p, '.card.turned .back :is(h3, li, button)')).join());
  await p.tap('.card.turned [data-unflip]');
  await scrollTo(p, 7.5); await p.setViewport(phone(844, 390)); await wait(900); ok('turning the phone keeps the room', Math.abs((await t(p)) - 7.5) < 0.05, await t(p));
  await p.setViewport(phone(390, 844)); await wait(900); ok('and turning it back too', Math.abs((await t(p)) - 7.5) < 0.05, await t(p));
  await p.tap('#menu-btn'); await wait(200); await p.touchscreen.tap(190, 700); await wait(200); ok('a tap outside closes the menu', !(await p.$eval('#menu', (m) => m.classList.contains('open'))));
  await p.tap('#guide-btn'); await wait(400); const say = async (q) => { await p.type('#guide-in', q); await p.keyboard.press('Enter'); }, press = (x) => p.evaluate((x) => [...document.querySelectorAll('#guide-next > *')].find((b) => b.textContent === x).click(), x);
  const landed = async () => { await wait(1300); await p.waitForFunction(() => !document.documentElement.classList.contains('flying'), { timeout: 9000 }); await wait(300); };
  await say('hello'); await say('what services are there'); await say('give me a tour'); await landed(); await press('End the tour'); await wait(300);
  ok('the last answer is in view after the tour', await p.$eval('#guide-log', (l) => { const a = l.getBoundingClientRect(), b = l.lastChild.getBoundingClientRect(); return b.top >= a.top - 1 && b.bottom <= a.bottom + 1; }));
  await say('give me a tour'); await landed(); for (let i = 0; i < 4; i++) { await press('Next room'); await landed(); }
  ok('the last tour stop can be read in Contact', !(await hidden(p, '#guide-log p:last-child, #guide-next button')).length); await press('Done'); await wait(200); ok('Done closes the guide', await p.$eval('#guide-box', (b) => b.hidden));
  await p.browser().close();
}
async function sideways(w, h) {
  const p = await open(w, h), n = `${w}x${h}`, see = async (name, s) => { const x = await hidden(p, s); ok(`${n} ${name} fits`, !x.length, x.join(' | ')); };
  await see('first screen', '#bar a, #bar button, h1, .hero-text a');
  await scrollTo(p, 1.5); await see('About', '#about h2, #about .sheet p'); await scrollTo(p, 2.5); await see('room choice', '#hub button');
  for (let i = 0; i < 6; i++) { await scrollTo(p, 3.005 + i / 7, 700); await see(`project ${i + 1}`, '.work.on :is(h3, p, button)'); }
  await p.tap('.work.on button'); await wait(700); await see('reel window', '#work-dialog :is(h2, button)'); await p.keyboard.press('Escape'); await wait(300);
  await scrollTo(p, 3.005); await p.tap('.work.on button'); await wait(700); await see('project window', '#work-dialog :is(h2, button, a)'); await p.keyboard.press('Escape'); await wait(300);
  await scrollTo(p, 5.34); await p.tap('.card.near .front'); await wait(1300); await see('turned card', '.card.turned .back :is(h3, li, button)'); await scrollTo(p, 7.5); await see('Tools', '#tools :is(h2, .how, button)');
  await p.tap('#guide-btn'); await wait(500); await see('guide', '#guide-log p:last-child, #guide-close, #guide-form button, #guide-in');
  ok(`${n} no sideways scroll`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await p.browser().close();
}
await Promise.all([upright(), sideways(844, 390), sideways(667, 375), sideways(740, 360)]);
ok('no errors', !errors.length, errors.join(' | '));
console.log(failed ? `${failed} failed` : 'All passed'); process.exit(failed ? 1 : 0);
