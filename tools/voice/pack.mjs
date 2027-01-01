// Turns the recordings into small MP3s for the site, and works out when each word starts, for the lips.
// Usage: node tools/voice/pack.mjs <lines.json> <takes folder>   (needs ffmpeg)
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { shapesOf } from '../../src/lips.js';

const [file, takes] = process.argv.slice(2), lines = JSON.parse(readFileSync(file, 'utf8')), out = new URL('../../public/voice/', import.meta.url), path = (f) => decodeURIComponent(new URL(f, out).pathname.replace(/^\/(?=[A-Z]:)/i, ''));
mkdirSync(path('.'), { recursive: true });
const ffmpeg = async (args) => (await promisify(execFile)('ffmpeg', ['-v', 'error', ...args], { maxBuffer: 1e8, encoding: 'buffer' })).stdout;
const picks = existsSync(`${takes}/picks.json`) ? JSON.parse(readFileSync(`${takes}/picks.json`, 'utf8')) : {}; // the best take of each line, from pick.py
const heard = Object.fromEntries(readFileSync(`${takes}/heard.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).map((r) => [r.name, r])); // from check.py
const WORD = /[\p{L}\p{M}\p{N}]+(?:['’][\p{L}]+)*/gu;
const clips = {}; let bytes = 0, missing = 0, clicks = 0;
// Which hundredths of a second have a voice in them, and the pauses of 0.12 s or longer between them.
async function listen(file) {
  const pcm = await ffmpeg(['-i', file, '-ac', '1', '-ar', '8000', '-f', 's16le', '-']), n = Math.floor(pcm.length / 160), level = [];
  for (let i = 0; i < n; i++) { let e = 0; for (let k = 0; k < 80; k++) { const v = pcm.readInt16LE((i * 80 + k) * 2) / 32768; e += v * v; } level.push(Math.sqrt(e / 80)); }
  const limit = Math.max(...level) * 0.05, runs = [];
  for (let i = 0; i < n; i++) if (level[i] > limit) { if (runs.length && i - runs.at(-1)[1] < 12) runs.at(-1)[1] = i + 1; else runs.push([i, i + 1]); }
  return { runs, level, limit };
}
// The start of every word, in hundredths of a second. Every comma and full stop should fall on a pause, and
// the rest of the words share the time by their length. Tries every way to put the stops on the pauses and keeps the best.
function wordStarts(words, { runs, level, limit }) {
  const sound = []; for (const [a, b] of runs) for (let i = a; i < b; i++) if (level[i] > limit) sound.push(i);
  const total = words.reduce((s, w) => s + w.u, 0), gaps = runs.slice(1).map((r, i) => ({ from: runs[i][1], to: r[0], share: sound.filter((x) => x < r[0]).length / sound.length, size: r[0] - runs[i][1] }));
  let u = 0; const stops = []; words.forEach((w, i) => { u += w.u; if (w.end && i < words.length - 1) stops.push({ i, share: u / total }); });
  // best[s][g]: cost of the first s stops using only the first g gaps. A stop may also have no pause.
  const best = [Array(gaps.length + 1).fill(0)], how = [[]];
  stops.forEach((stop, s) => { best.push([]); how.push([]); for (let g = 0; g <= gaps.length; g++) {
    let c = best[s][g] + 0.12, h = 'none';
    if (g) { if (best[s + 1][g - 1] < c) { c = best[s + 1][g - 1]; h = 'skip'; } const x = best[s][g - 1] + Math.abs(stop.share - gaps[g - 1].share) - Math.min(40, gaps[g - 1].size) / 1000; if (x < c) { c = x; h = 'use'; } }
    best[s + 1][g] = c; how[s + 1][g] = h;
  } });
  const cuts = []; for (let s = stops.length, g = gaps.length; s > 0;) { const h = how[s][g]; if (h === 'skip') g--; else { if (h === 'use') cuts.unshift({ after: stops[s - 1].i, ...gaps[--g] }); s--; } }
  const at = []; let first = 0, from = sound[0];
  for (const c of [...cuts, { after: words.length - 1, from: sound.at(-1) + 1 }]) {
    const part = words.slice(first, c.after + 1), here = sound.filter((x) => x >= from && x < c.from), all = part.reduce((s, w) => s + w.u, 0); let v = 0;
    for (const w of part) { at.push(here[Math.floor((v / all) * here.length)] ?? from); v += w.u; }
    first = c.after + 1; from = c.to;
  }
  return at;
}
async function pack({ name, written, words }) {
  const wav = `${takes}/${picks[name] || name}.wav`, mp3 = path(`${name}.mp3`);
  if (!existsSync(wav)) { missing++; return; }
  // A recording can begin or end with a click or a breath after a silence: leave those out.
  const { runs } = await listen(wav), { end } = heard[picks[name] || name] || {};
  while (end && runs.length > 1 && runs.at(-1)[0] > end * 100 + 8) { runs.pop(); clicks++; } // sound after the last word
  const small = (r) => r[1] - r[0] < 14;
  while (runs.length > 1 && small(runs.at(-1)) && runs.at(-1)[0] - runs.at(-2)[1] > 15) { runs.pop(); clicks++; }
  while (runs.length > 1 && small(runs[0]) && runs[1][0] - runs[0][1] > 15) { runs.shift(); clicks++; }
  const from = Math.max(0, runs[0][0] / 100 - 0.05), to = runs.at(-1)[1] / 100 + 0.14;
  await ffmpeg(['-y', '-i', wav, '-af', `atrim=${from}:${to},asetpts=PTS-STARTPTS,afade=t=out:st=${to - from - 0.08}:d=0.08,loudnorm=I=-17:TP=-2:LRA=7,aresample=24000`, '-ac', '1', '-b:a', '48k', '-map_metadata', '-1', mp3]);
  bytes += statSync(mp3).size;
  const marks = [...written.matchAll(WORD)].map((m, i) => ({ u: words[i].split(' ').reduce((s, w) => s + (shapesOf(w).units || 1), 0), end: /^["')\]]*\s*[.,!?:;–—।]/.test(written.slice(m.index + m[0].length)) }));
  clips[name] = wordStarts(marks, await listen(mp3));
}
const left = [...lines]; await Promise.all([1, 2, 3, 4].map(async () => { while (left.length) await pack(left.shift()); }));
for (const f of readdirSync(path('.'))) if (f.endsWith('.mp3') && !clips[f.slice(0, -4)]) rmSync(path(f)); // lines that are no longer said
writeFileSync(path('clips.json'), JSON.stringify(Object.fromEntries(Object.entries(clips).sort())));
console.log(Object.keys(clips).length, 'clips,', (bytes / 1e6).toFixed(1), 'MB,', missing, 'missing,', clicks, 'leftover sounds cut, clips.json', Math.round(JSON.stringify(clips).length / 1024), 'KB');
