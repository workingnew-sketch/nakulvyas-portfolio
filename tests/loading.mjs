// Checks the loading ring on a slow connection. Usage: node tests/loading.mjs <url> [outDir]
import puppeteer from 'puppeteer-core';
const [url, out] = process.argv.slice(2);
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
let failed = 0;
const ok = (name, pass, info = '') => { if (!pass) failed++; console.log(pass ? 'PASS' : 'FAIL', name, info); };

async function run(label, viewport, { theme = 'dark', block = false, noFonts = false } = {}) {
  const context = await browser.createBrowserContext(), page = await context.newPage(); // empty cache, like a first visit
  await page.setViewport(viewport);
  const cdp = await page.createCDPSession(), sizes = {}, urls = {};
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 80, downloadThroughput: 70_000, uploadThroughput: 50_000 });
  cdp.on('Network.requestWillBeSent', (e) => { urls[e.requestId] = e.request.url; });
  cdp.on('Network.loadingFinished', (e) => { if (/assets\/index.*\.js/.test(urls[e.requestId])) (sizes.js ??= []).push(e.encodedDataLength); });
  if (noFonts) await cdp.send('Network.setBlockedURLs', { urls: ['*.woff2'] });
  if (block) await cdp.send('Network.setBlockedURLs', { urls: ['*assets/index*.js'] });
  await page.evaluateOnNewDocument((t) => {
    try { localStorage.setItem('theme', t); } catch { /* about:blank */ }
    window.__seen = [];
    const id = setInterval(() => {
      const fill = document.querySelector('#intro .fill'), intro = document.querySelector('#intro');
      if (intro && getComputedStyle(intro).position !== 'fixed') return; // no styles yet: the browser paints nothing
      if (fill) window.__seen.push([Math.round(performance.now()), +(1 - parseFloat(getComputedStyle(fill).strokeDashoffset.replace('calc(', ''))).toFixed(3), intro.classList.contains('open'), intro.innerText.trim()]);
      else if (window.__seen.length) clearInterval(id);
    }, 50);
  }, theme);
  const loading = page.goto(url, { waitUntil: 'load', timeout: 60000 }).catch(() => {});
  if (block) {
    await loading; await new Promise((r) => setTimeout(r, 1500));
    ok(`${label}: page still readable when the code fails to load`, await page.evaluate(() => getComputedStyle(document.querySelector('#intro')).display === 'none' && document.querySelector('h1').offsetHeight > 0));
  } else {
    await page.waitForFunction(() => window.__seen.some((s) => s[1] > 0.4), { timeout: 40000 });
    if (out) await page.screenshot({ path: `${out}/ring_${label}.png` });
    await page.waitForFunction(() => !document.querySelector('#intro'), { timeout: 40000 });
    if (out) await page.screenshot({ path: `${out}/ring_${label}_after.png` });
    const seen = await page.evaluate(() => window.__seen), values = seen.map((s) => s[1]);
    const opened = seen.find((s) => s[2]);
    const back = values.findIndex((v, i) => i && v < values[i - 1] - 0.002);
    ok(`${label}: ring only moves forward`, back < 0, back < 0 ? '' : JSON.stringify(seen.slice(Math.max(0, back - 2), back + 3)));
    ok(`${label}: ring moves in many small steps`, new Set(values).size > 15, `${new Set(values).size} steps`);
    ok(`${label}: ring is full before the doors open`, opened?.[1] > 0.98, `${opened?.[1]} at ${opened?.[0]} ms`);
    ok(`${label}: the 3D castle is there`, await page.evaluate(() => document.documentElement.matches('.js.journey.ready')));
    ok(`${label}: no loading text`, seen.every((s) => !s[3]));
    ok(`${label}: site code downloaded once`, sizes.js?.filter((n) => n > 5000).length === 1, JSON.stringify(sizes.js));
  }
  await context.close();
}
await Promise.all([
  run('desktop', { width: 1440, height: 900 }),
  run('phone_light', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, { theme: 'light' }),
  run('no_fonts', { width: 390, height: 844, isMobile: true, hasTouch: true }, { noFonts: true }),
  run('blocked', { width: 1280, height: 720 }, { block: true }),
]);
await browser.close();
console.log(failed ? `${failed} failed` : 'All passed');
process.exit(failed ? 1 : 0);
