// Lip sync for the browser's voice. The browser gives no sound to measure, but it says when each word starts.
// Every word is turned into mouth shapes from its spelling, and played from that moment. Pauses keep the mouth closed.

import { syllables } from './hinglish.js';

// Mouth shapes: amounts of the model's face shapes, and how long each takes compared with the others.
const V = (o, d) => ({ o, d });
const SHAPE = {
  A: V({ viseme_AA: 0.85 }, 1.5), U: V({ viseme_AA: 0.5 }, 1), E: V({ viseme_EE: 0.45, viseme_AA: 0.3 }, 1.2), I: V({ viseme_EE: 0.6 }, 1), Y: V({ viseme_EE: 0.8 }, 1.3), O: V({ viseme_OH: 0.85 }, 1.4), W: V({ viseme_OO: 0.85 }, 0.9), Q: V({ viseme_OO: 0.8 }, 1.3), R: V({ viseme_OO: 0.35, viseme_AA: 0.12 }, 0.8),
  M: V({ viseme_MBP: 1 }, 0.9), F: V({ viseme_FV: 0.9 }, 0.9), S: V({ viseme_EE: 0.25 }, 0.9), C: V({ viseme_OO: 0.42, viseme_EE: 0.15 }, 1), T: V({ viseme_EE: 0.25, viseme_AA: 0.08 }, 0.7), D: V({ viseme_EE: 0.32, viseme_AA: 0.12 }, 0.8), H: V({ viseme_AA: 0.25 }, 0.5),
};
// Common words that are not said the way they are spelled.
const WORDS = { a: 'U', the: 'DU', i: 'AY', my: 'MAY', by: 'MAY', you: 'YQ', your: 'YOR', to: 'TQ', do: 'TQ', who: 'HQ', whose: 'HQS', of: 'UF', one: 'WUT', once: 'WUTS', two: 'TQ', are: 'AR', was: 'WUS', what: 'WUT', were: 'WR', have: 'HAF', has: 'HAS', some: 'SUM', come: 'TUM', does: 'TUS', done: 'TUT', says: 'SES', said: 'SET', they: 'DEY', there: 'DER', their: 'DER', where: 'WER', here: 'HYR', work: 'WRT', works: 'WRTS', word: 'WRT', world: 'WRTT', good: 'TQT', look: 'TQT', could: 'TQT', would: 'WQT', should: 'CQT', people: 'MYMT', video: 'FITYO', videos: 'FITYOS', website: 'WEMSAYT', business: 'MISTES', only: 'OTTY', any: 'ETY', anything: 'ETYDIT', many: 'METY', he: 'HY', she: 'CY', we: 'WY', me: 'MY', be: 'MY', no: 'TO', so: 'SO', go: 'TO', know: 'TO', how: 'HAQ', now: 'TAQ', about: 'UMAQT', show: 'CO', guide: 'TAYT', nakul: 'TUTQT', vyas: 'FYAS', jalna: 'CATTA', orbit: 'ORMIT' };
const LETTERS = { a: 'EY', b: 'MY', c: 'SY', d: 'TY', e: 'Y', f: 'EF', g: 'CY', h: 'EYC', i: 'AY', j: 'CEY', k: 'TEY', l: 'ET', m: 'EM', n: 'ET', o: 'O', p: 'MY', q: 'TYQ', r: 'AR', s: 'ES', t: 'TY', u: 'YQ', v: 'FY', w: 'TUMTYQ', x: 'ETS', y: 'WAY', z: 'SET' };
const DIGITS = ['SYRO', 'WUT', 'TQ', 'DRY', 'FOR', 'FAYF', 'SITS', 'SEFET', 'EYT', 'TAYT'];
// Spelling to sounds, longest match first.
const RULES = [[/^(tion|sion)/, 'CUT'], [/^(ight|igh)/, 'AYT'], [/^ough/, 'O'], [/^augh/, 'OF'], [/^tch/, 'C'], [/^(sh|ch)/, 'C'], [/^ph/, 'F'], [/^th/, 'D'], [/^wh/, 'W'], [/^(ck|ng|gh|kn)/, 'T'], [/^qu/, 'TW'], [/^(ee|ea|ie)/, 'Y'], [/^(ai|ay|ei|ey)/, 'EY'], [/^(oo|ew|ue)/, 'Q'], [/^(ou|ow)/, 'AQ'], [/^(oa|oe)/, 'O'], [/^(oi|oy)/, 'OY'], [/^(au|aw)/, 'O'], [/^(er|ir|ur)/, 'R'], [/^a[^aeiouywr]e(?![a-z])/, 'EY_'], [/^i[^aeiouywr]e(?![a-z])/, 'AY_'], [/^o[^aeiouywr]e(?![a-z])/, 'O_'], [/^u[^aeiouywr]e(?![a-z])/, 'Q_'], [/^(mm|pp|bb)/, 'M'], [/^ff/, 'F'], [/^(ss|zz)/, 'S'], [/^(tt|dd|ll|nn|gg|cc)/, 'T'], [/^rr/, 'R']];
const ONE = { a: 'A', b: 'M', c: 'T', d: 'T', e: 'E', f: 'F', g: 'T', h: 'H', i: 'I', j: 'C', k: 'T', l: 'T', m: 'M', n: 'T', o: 'O', p: 'M', q: 'T', r: 'R', s: 'S', t: 'T', u: 'U', v: 'F', w: 'W', x: 'TS', y: 'Y', z: 'S' };

// Hindi is written the way it is said, so each letter gives its sound directly.
const HINDI = { a: 'U', aa: 'A', i: 'I', ee: 'Y', u: 'Q', oo: 'Q', e: 'E', ai: 'E', ye: 'IE', yee: 'Y', o: 'O', au: 'O', ri: 'RI', p: 'M', ph: 'M', b: 'M', bh: 'M', m: 'M', f: 'F', v: 'F', s: 'S', z: 'S', sh: 'C', ch: 'C', chh: 'C', j: 'C', jh: 'C', r: 'R', rh: 'R', h: 'H', y: 'I' };

export function sounds(word) {
  if (/[\u0900-\u097F]/.test(word)) return syllables(word).map(([s]) => HINDI[s] || 'T').join('');
  if (/^\d+$/.test(word)) return [...word].map((c) => DIGITS[c]).join('');
  if (/^[A-Z]{2,4}$/.test(word)) return [...word.toLowerCase()].map((c) => LETTERS[c]).join(''); // AI, SEO
  if (/['’]s$/i.test(word)) return sounds(word.slice(0, -2)) + 'S';
  let w = word.toLowerCase().replace(/[^a-z0-9]/g, ''), out = ''; if (WORDS[w]) return WORDS[w];
  for (let i = 0; i < w.length;) {
    const rest = w.slice(i);
    if (/\d/.test(w[i])) { out += DIGITS[w[i++]]; continue; }
    if (i && (rest === 'e' || rest === 'es' && /[^cszxg]/.test(w[i - 1])) && /[aeiouy]/.test(w.slice(0, i))) { if (rest === 'es') out += 'S'; break; } // silent e
    const r = RULES.find(([re]) => re.test(rest));
    if (!r) { out += ONE[w[i++]] || ''; continue; }
    if (r[1].endsWith('_')) { out += r[1].slice(0, -1) + (ONE[w[i + 1]] || ''); break; } // name, side, home
    out += r[1]; i += rest.match(r[0])[0].length;
  }
  return out;
}

const UNIT = 74; // milliseconds for one unit at normal speed, corrected while the voice is speaking
const NONE = {}, REST = { viseme_AA: 0.16, viseme_EE: 0.1 };
export function shapesOf(word) { const s = [...sounds(word)].map((c) => SHAPE[c]), d = s.reduce((n, x) => n + x.d, 0) || 1; let at = 0; return { units: d, list: s.map((x) => { const mid = at + x.d / 2; at += x.d; return { o: x.o, mid }; }) }; }

const WORD = /[\p{L}\p{M}\p{N}]+(?:['’][\p{L}]+)*/gu;

export function createLips() {
  let words = [], now = null, started = 0, heard = false, on = false, pace = 1;
  const begin = (i, t) => { const w = words[i]; if (w) now = { i, t, ms: w.units * UNIT * pace * w.slow, w }; };
  return {
    get speaking() { return on; },
    // The voice has begun this text. `source` is the same words as they were written, if the voice got another spelling.
    start(text, t, source = text) {
      const written = source.match(WORD);
      words = [...text.matchAll(WORD)].map((m, i) => { const after = text.slice(m.index + m[0].length); return { from: m.index, to: m.index + m[0].length, slow: /^["')\]]*\s*[.,!?:;–—।]/.test(after) || !after.trim() ? 1.25 : 1, gap: /^["')\]]*[.!?:;।]/.test(after) ? 750 : /^["')\]]*\s*[,–—(]/.test(after) ? 420 : 0, ...shapesOf(written[i] || m[0]) }; });
      now = null; heard = false; on = true; started = t;
    },
    // The voice has reached the word at this place in the text.
    word(index, t) {
      const i = words.findIndex((w) => index < w.to); if (i < 0 || !on) return;
      if (now && heard && i === now.i + 1 && !now.w.gap) pace += (Math.min(1.7, Math.max(0.55, (t - now.t) / (now.w.units * UNIT))) - pace) * 0.18;
      heard = true; begin(i, t);
    },
    stop() { on = false; now = null; },
    // Mouth shapes for this moment.
    at(t) {
      if (!on) return null;
      // A voice that never reports its words: run through the text at the usual speed.
      if (!heard && t - started > 400) { if (!now) begin(0, started + 100); while (now && t > now.t + now.ms + now.w.gap && now.i + 1 < words.length) begin(now.i + 1, now.t + now.ms + now.w.gap); }
      if (!now) return NONE;
      const x = (t - now.t) / (UNIT * pace * now.w.slow), L = now.w.list, n = L.length; if (!n) return NONE;
      // The word took longer than expected and no pause follows: keep the lips a little apart until the next word.
      if (x > now.w.units + 0.6) return !now.w.gap && now.i + 1 < words.length && x < now.w.units + 4 ? REST : NONE;
      // Glide from the middle of one sound to the middle of the next.
      let k = L.findIndex((s) => s.mid > x); const a = k === 0 ? null : L[k < 0 ? n - 1 : k - 1], b = k < 0 ? null : L[k], from = a ? a.mid : Math.min(0, x), to = b ? b.mid : now.w.units + 0.6;
      let f = Math.min(1, Math.max(0, (x - from) / (to - from || 1))); f = f * f * (3 - 2 * f); const out = {};
      if (a) for (const s in a.o) out[s] = a.o[s] * (1 - f); if (b) for (const s in b.o) out[s] = (out[s] || 0) + b.o[s] * f;
      return out;
    },
  };
}
