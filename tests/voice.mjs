// Checks that the guide speaks with the recorded voice. Usage: node tests/voice.mjs <url> [desktop|phone]
import { existsSync, readFileSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { clipsFor, pieces } from '../src/voice.js';

const [url, size = 'desktop'] = process.argv.slice(2), wait = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0; const ok = (name, pass, info = '') => { if (!pass) failed++; console.log(pass ? 'PASS' : 'FAIL', `${size} ${name}`, pass ? '' : info); };
const root = new URL('../', import.meta.url), file = (f) => decodeURIComponent(new URL(f, root).pathname.replace(/^\/(?=[A-Z]:)/i, ''));
const clips = JSON.parse(readFileSync(file('public/voice/clips.json'), 'utf8'));

// Every line has its recording, and every recording has a time for each of its words.
const list = `${tmpdir()}/voice-lines.json`; execFileSync(process.execPath, [file('tools/voice/lines.mjs'), list]);
const lines = JSON.parse(readFileSync(list, 'utf8')), missing = lines.filter((l) => !clips[l.name] || !existsSync(file(`public/voice/${l.name}.mp3`)));
ok('every line is recorded', !missing.length, `${missing.length} missing, such as: ${missing[0]?.written}`);
const WORD = /[\p{L}\p{M}\p{N}]+(?:['’][\p{L}]+)*/gu, wrong = lines.filter((l) => clips[l.name] && (clips[l.name].length !== l.written.match(WORD).length || clips[l.name].some((t, i, a) => t < (a[i - 1] ?? 0))));
ok('every word has its time', !wrong.length, wrong[0]?.written);
const two = lines.slice(0, 40).filter((l) => clips[l.name]).slice(0, 2).map((l) => l.written); ok('joined answers find their clips', clipsFor(two.join(' '), clips)?.length === 2); ok('a changed line is not played', clipsFor('ये नई line है।', clips) === null && pieces('एक। दो।').length === 1);

const browser = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
const page = await browser.newPage(), errors = []; page.on('pageerror', (e) => errors.push(e.message));
await page.setViewport(size === 'phone' ? { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { width: 1280, height: 800 });
await page.evaluateOnNewDocument(() => {
  window.__played = []; window.__browser = [];
  const play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { if (this.src.includes('/voice/')) { window.__player = this; window.__played.push(this.src.split('/').pop()); } return play.call(this); };
  if (window.speechSynthesis) SpeechSynthesis.prototype.speak = (u) => { window.__browser.push(u.text); };
});
let lose = false; await page.setRequestInterception(true); page.on('request', (r) => (lose && r.url().endsWith('.mp3') ? r.abort() : r.continue()));
await page.goto(url); await page.waitForSelector('html.ready', { timeout: 60000 }); await wait(1500);
const press = (s) => (size === 'phone' ? page.tap(s) : page.click(s)), state = () => page.evaluate(() => ({ played: window.__played, browser: window.__browser, at: window.__player?.currentTime ?? 0, paused: window.__player?.paused ?? true }));
const say = async (q) => { await page.type('#guide-in', q); await page.keyboard.press('Enter'); };
ok('the hello is fetched before the tap', await page.evaluate(() => performance.getEntriesByType('resource').filter((r) => r.name.includes('/voice/')).length) >= 2);
await press('#guide-btn'); await page.waitForFunction(() => window.__player?.currentTime > 0.3, { timeout: 10000 }).catch(() => {});
const hello = await state(); ok('hello is in the recorded voice', hello.played.length === 1 && hello.at > 0.3 && !hello.paused && !hello.browser.length, JSON.stringify(hello));
await page.waitForFunction(() => window.__played.length > 1, { timeout: 15000 }).catch(() => {}); ok('the next piece follows by itself', (await state()).played.length === 2, JSON.stringify(await state()));
await say('tell me a joke'); await wait(900); const joke = await state(); ok('a new answer cuts off the old one', joke.played.length === 3 && joke.at < 1 && !joke.paused, JSON.stringify(joke));
await press('#voice'); await wait(200); ok('the Voice switch stops it', (await state()).paused); const n = (await state()).played.length; await say('another one'); await wait(500); ok('and keeps it quiet', (await state()).played.length === n); await press('#voice');
await say('how much does it cost'); await wait(700); await press('#guide-close'); await wait(200); ok('Close stops it', (await state()).paused && (await state()).played.length === n + 1, JSON.stringify(await state()));
await press('#guide-btn'); await wait(300); lose = true; await say('who is nakul'); await wait(1200); ok('the browser voice helps when a recording does not load', (await state()).browser.join(' ').length > 20, JSON.stringify(await state()));
ok('no errors', !errors.length, errors.join(' | '));
// On a slow line the list is not there yet: the tap itself must start the player, or an iPhone stays silent.
const slow = await browser.newPage(); await slow.evaluateOnNewDocument(() => { window.__taps = []; const play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__taps.push([this.src.slice(0, 10), !!window.event && window.event.type === 'click']); return play.call(this); }; });
await slow.setRequestInterception(true); slow.on('request', async (r) => { if (r.url().endsWith('clips.json')) await wait(9000); r.continue().catch(() => {}); });
await slow.setViewport({ width: 1280, height: 800 }); await slow.goto(url, { waitUntil: 'domcontentloaded' }); await slow.waitForSelector('html.ready', { timeout: 60000 }); await slow.$eval('#guide-btn', (b) => b.click());
const first = await slow.evaluate(() => window.__taps[0]); ok('a tap starts the player even on a slow line', first?.[0] === 'data:audio' && first[1], JSON.stringify(first));
await slow.waitForFunction(() => window.__taps.length > 1, { timeout: 20000 }).catch(() => {}); ok('and the hello follows', (await slow.evaluate(() => window.__taps.length)) > 1);
await browser.close(); console.log(failed ? `${failed} failed` : 'All passed'); process.exit(failed ? 1 : 0);
