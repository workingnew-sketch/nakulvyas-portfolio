// Screenshots of the journey. Usage: node tests/shots.mjs <url> <outDir> <desktop|mobile|flat> <t,t,t>
import puppeteer from 'puppeteer-core';
const [url, out, mode, list, theme] = process.argv.slice(2);
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
await page.setViewport(mode === 'mobile' ? { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { width: 1440, height: 900 });
if (mode === 'flat') await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
page.on('console', (m) => ['error', 'warn'].includes(m.type()) && console.log(m.type(), m.text().slice(0, 300)));
page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
page.on('requestfailed', (r) => console.log('FAILED', r.url(), r.failure()?.errorText));
if (theme) await page.evaluateOnNewDocument((t) => localStorage.setItem('theme', t), theme);
await page.goto(`${url}?debug`, { waitUntil: 'load' });
await new Promise((r) => setTimeout(r, 3400));
for (const t of list.split(',').map(Number)) {
  await page.evaluate((t) => {
    const s = [...document.querySelectorAll('.scene')][Math.floor(t)];
    const span = s.id === 'end' ? s.offsetHeight - innerHeight : s.offsetHeight;
    scrollTo(0, s.offsetTop + span * (t % 1) + 1);
  }, t);
  await new Promise((r) => setTimeout(r, 1500));
  await page.screenshot({ path: `${out}/${theme || 'dark'}_${mode}_${t.toFixed(2)}.png` });
}
console.log(JSON.stringify(await page.evaluate(() => ({ info: window.__site?.journey?.info, overflow: document.documentElement.scrollWidth - innerWidth }))));
await browser.close();
