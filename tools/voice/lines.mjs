// Lists every piece the guide can say aloud, for recording. Usage: node tools/voice/lines.mjs <out.json>
import { writeFileSync } from 'node:fs';
import { createBrain } from '../../src/brain.js';
import { FACTS, TOPICS } from '../../src/answers.js';
import { JOKES_SAY, TOUR_SAY, HELLO_SAY, LOST_SAY, spoken } from '../../src/hinglish.js';
import { PROJECTS, SERVICES } from '../../src/content.js';
import { clipId, pieces } from '../../src/voice.js';

const said = new Set([...JOKES_SAY, ...TOUR_SAY, HELLO_SAY, LOST_SAY]);
for (const e of [...FACTS, ...TOPICS]) for (const service of [undefined, ...SERVICES]) for (let i = 0; i < (Array.isArray(e.text) ? e.text.length : 1); i++) { const s = spoken(e.id, { service }, i); if (s) said.add(s); }
const talk = (...qs) => { const b = createBrain(); for (const q of qs) said.add(b.reply(q).say); };
for (const p of PROJECTS) for (const q of ['what was his role', 'who is in it', 'which tools', 'can i download it', 'open it', 'tell me more']) talk(`tell me about ${p.title}`, q);
for (const s of SERVICES) for (const q of ['tell me more', 'show me an example', 'how much is it', 'how long will it take']) talk(s.id, q);
talk('show me an example');
for (const r of ['about', 'work', 'skills', 'tools', 'contact']) talk(`take me to the ${r} room`);
for (const q of ['change the theme', 'light theme', 'dark theme']) talk(q);
talk('give me a tour', 'stop');

// English short forms and numbers, spelled the way they are said in Hinglish.
const SAID = [[/Nakul/g, 'नकुल'], [/Jalna/g, 'जालना'], [/Maharashtra/g, 'महाराष्ट्र'], [/\bPune\b/g, 'पुणे'], [/\b587\b/g, 'पाँच सौ सत्तासी'], [/\b130\b/g, 'एक सौ तीस'], [/\b99\b/g, 'निन्यानवे'], [/\b4K\b/g, 'फ़ोर के'], [/\b3D\b/g, 'थ्री डी'],
  [/\bSEO\b/g, 'एस ई ओ'], [/\bAEO\b/g, 'ए ई ओ'], [/\bGEO\b/g, 'जी ई ओ'], [/\bAI\b/g, 'ए आई'], [/\bPC\b/g, 'पी सी'], [/\bPDF\b/g, 'पी डी एफ'], [/\bQR\b/g, 'क्यू आर'], [/\bv7\b/g, 'वी सेवन'], [/\bChatGPT\b/g, 'चैट जीपीटी'], [/CaptionLelo/g, 'कैप्शन लेलो'], [/Three\.js/g, 'थ्री जे एस'], [/\bCanva\b/g, 'कैनवा'], [/\bFigma\b/g, 'फ़िग्मा'],
  [/\b(\d+)\b/g, (m, n) => ['शून्य', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ', 'दस', 'ग्यारह', 'बारह', 'तेरह', 'चौदह', 'पंद्रह', 'सोलह', 'सत्रह', 'अठारह', 'उन्नीस', 'बीस', 'इक्कीस', 'बाईस', 'तेईस', 'चौबीस', 'पच्चीस'][n] ?? m], [/["“”]/g, '']];
const list = new Map();
for (const s of said) for (const text of pieces(s)) list.set(clipId(text), text);
const aloud = (t) => SAID.reduce((x, [a, b]) => x.replace(a, b), t), WORD = /[\p{L}\p{M}\p{N}]+(?:['’][\p{L}]+)*/gu; // the same words as in guide.js
const lines = [...list].map(([name, text]) => ({ name, written: text, text: aloud(text), words: text.match(WORD).map(aloud) }));
writeFileSync(process.argv[2], JSON.stringify(lines, null, 1));
console.log(lines.length, 'pieces,', lines.reduce((n, l) => n + l.text.length, 0), 'letters, shortest', Math.min(...lines.map((l) => l.text.length)), 'longest', Math.max(...lines.map((l) => l.text.length)));
