// Turns a visitor's sentence into an answer. No network and no page access, so it can be tested in Node.
import { FACTS, HELLO, JOKES, LOST, PROJECTS, TOPICS, TOUR, askNakul, examples, open } from './answers.js';
import { HELLO_SAY, JOKES_SAY, LOST_SAY, PROJECT_SAY, SERVICE_SAY, TOUR_SAY, exampleSay, spoken } from './hinglish.js';

const PHRASES = [
  [/\bhw\b/g, 'how'], [/\bwhats\b/g, 'what is'], [/\b(this|the) (web ?)?(site|page)\b/g, 'thissite'], [/\bvoice[ -]overs?\b/g, ' voiceover '], [/\bmobile (no|num|number)\b/g, ' phone number '],
  [/\b(how much|what)\b.*\b(cost|costs|charge|charges|price)\b|\bhow much (is|for|do|does|will|would)\b/g, ' price '], [/\bhow long\b(?!.*\b(been|experience)\b)/g, ' duration '], [/\bhow old\b/g, ' age '],
  [/\bafter effects?\b/g, ' aftereffects '], [/\bpremiere( pro)?\b/g, ' premiere '], [/\bcaption lelo\b/g, ' captionlelo '], [/\bchat gpt\b/g, ' chatgpt '],
  [/\bmenu cards?\b/g, 'flyer'], [/\bfull time\b/g, ' fulltime '], [/\bpart time\b/g, ' parttime '], [/\bthree ?js\b|\bthree\.js\b/g, ' threejs '], [/\bweb ?app(s)?\b/g, ' webapp '], [/\bmeta ads?\b/g, ' meta ads '],
  [/\b(what is|what are|what does|meaning of|explain|difference between|define|full form of)\b(?=.*\b(seo|aeo|geo|meta ads?|motion graphics?|kinetic typography|hook|call to action|cta|landing page|reframing|watermark|digital card)\b)(?!.*\b(price|cost|charge|service)s?\b)/g, ' define '], [/\bcta\b/g, ' call to action '],
];
// Different words for the same thing, including common Hindi ones.
const SAME = {
  price: 'cost costing pricing paisa paise kitna kitne kitni daam rupay rupaye rs inr पैसा पैसे कितना कितने कीमत', work: 'kaam काम kam works', project: 'projekt प्रोजेक्ट', who: 'kaun kon कौन', where: 'kahan kaha kidhar कहाँ कहां', how: 'kaise कैसे', what: 'kya kia क्या',
  contact: 'baat sampark बात संपर्क', skill: 'hunar हुनर', tool: 'auzaar औज़ार औजार', about: 'kahani कहानी', make: 'banao banwana banwani banana banate banado create build develop design\'s', need: 'chahiye chaiye want require चाहिए', show: 'play dikhao dikha dekho dekhna see view watch display दिखाओ',
  joke: 'mazak chutkula hasao funny laugh jokes मज़ाक जोक चुटकुला', thank: 'shukriya dhanyavad dhanyawad thanks thankyou thx शुक्रिया धन्यवाद', hello: 'namaste namaskar नमस्ते hii helo hallo', video: 'vedio vido vdo videos वीडियो', website: 'websites site webpage वेबसाइट', reel: 'reels रील shorts', time: 'samay kab कब',
  phone: 'cell', email: 'mail gmail', picture: 'pic pics', headline: 'news', grow: 'growth', married: 'single', nakul: 'नकुल', voiceover: 'voiceovers',
};
const canon = {};
for (const [k, v] of Object.entries(SAME)) for (const w of v.split(' ')) if (w) canon[w] = k;
const STOP = new Set('a an the is are am was were be been do does did can could will would should shall may might i me my we us our you your u ur he his him she her they them their it its this that these those of for to in on at by with from as and or but if so then than there here have has had get got give tell know like just please pls plz some any all very really also too want need make let go more one run help ka ki ke hai hain ho mein se ko aur toh nahi aap mujhe mera meri aapka apka aapki aapke kar karo karte karna karni loge bhi add old new ek bhai sir bro है हैं का की के में मुझे'.split(' '));
const QUESTION = new Set(['who', 'what', 'where', 'when', 'why', 'how', 'which', 'whose', 'show', 'many']);

const stem = (w) => {
  if (w.length < 4 || /[^a-z]/.test(w)) return w === 'ads' ? 'ad' : w;
  let s = w.replace(/ies$/, 'y');
  s = s.replace(/([^aeious])s$/, '$1').replace(/es$/, 'e').replace(/([aeio])s$/, '$1');
  if (s.length > 5) s = s.replace(/(ing|ed)$/, '');
  return s.length > 4 ? s.replace(/e$/, '') : s;
};
const root = (w) => (STOP.has(w) ? w : stem(w));
export function words(text) {
  let q = ` ${text.toLowerCase().normalize('NFKC').replace(/[’‘]/g, "'").replace(/'s\b/g, ' is').replace(/n't\b/g, ' not')} `;
  for (const [re, to] of PHRASES) q = q.replace(re, (m) => (to === ' price ' || to === ' duration ' || to === ' age ' ? `${to}${m.replace(/\b(how much|how long|how old)\b/g, ' ')}` : to));
  return q.split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean).map((w) => canon[w] || w);
}

// ---- Index: every entry becomes weighted terms; rare terms count for more ----
const entries = [...TOPICS, ...FACTS].map((e) => {
  const strong = new Set(words(e.words).filter((w) => !STOP.has(w)).map(stem)), samples = e.ask.map((a) => words(a).map(root));
  const soft = new Set(samples.flat().filter((w) => !STOP.has(w) && !QUESTION.has(w)));
  return { ...e, strong, soft, samples, boost: e.strong || 1 };
});
const df = new Map();
for (const e of entries) for (const t of new Set([...e.strong, ...e.soft])) df.set(t, (df.get(t) || 0) + 1);
const idf = (t) => (t === 'nakul' ? 0.3 : 1 + Math.log(entries.length / (df.get(t) || 0.7)) / 2);
const vocab = [...new Set([...df.keys(), ...entries.flatMap((e) => e.samples.flat())])], known = new Set(vocab);

function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
// Forgives a typing mistake in longer words.
function spell(t) {
  if (known.has(t) || t.length < 5 || STOP.has(t) || /[^a-z]/.test(t)) return t;
  let best = t, at = t.length >= 8 ? 2.5 : 1.5;
  for (const v of vocab) if (v.length > 3 && v[0] === t[0] && Math.abs(v.length - t.length) < at) { const d = distance(t, v); if (d < at) { at = d; best = v; } }
  return best;
}
const likeness = (a, b) => { const A = new Set(a), B = new Set(b); let n = 0; for (const t of A) if (B.has(t)) n++; return (2 * n) / (A.size + B.size); };

function match(text) {
  const all = words(text).map((w) => (STOP.has(w) ? w : spell(stem(w)))), terms = [...new Set(all.filter((t) => !STOP.has(t) && !QUESTION.has(t)))];
  // Words the guide has never seen lower the score a little, but cannot hide a clear topic.
  const total = terms.reduce((n, t) => n + (df.has(t) ? idf(t) : 0), 0) + Math.min(1.4, terms.filter((t) => !df.has(t)).length * 0.7) || 1;
  const define = all.includes('defin') || all.includes('define');
  const scored = entries.map((e) => {
    let hit = 0;
    for (const t of terms) hit += e.strong.has(t) ? idf(t) * (e.aspect ? 1.5 : 1) * e.boost : e.soft.has(t) ? idf(t) * 0.55 : 0;
    const like = Math.max(...e.samples.map((s) => likeness(all, s)));
    let score = hit / total;
    if (!hit && terms.length && like < 0.8) return { e, score: 0, like };
    score = score * 0.75 + (like > 0.45 ? like * 0.7 : 0) + (like > 0.95 ? 0.6 : 0);
    if (e.need && !e.need.test(text)) score = 0;
    if (define !== !!e.define) score *= 0.5;
    return { e, score, like };
  }).sort((a, b) => b.score - a.score);
  const first = (kind) => { const s = scored.find((x) => x.e.kind === kind && [...x.e.strong].some((t) => terms.includes(t))); return s?.e; };
  const named = scored.find((x) => x.e.kind === 'project' && terms.includes([...x.e.strong][0]))?.e;
  return { all, terms, scored, best: scored[0], project: named || first('project'), named, service: first('service'), tool: first('tool') };
}

const COMMAND = /^\s*(please\s+|can you\s+|could you\s+|ok(ay)?\s+)*(show|take|go|open|play|bring|visit|jump|walk|watch|switch|let me see|i want to see|let us see)\b|\bdikhao\b|दिखाओ/i;
const people = (p) => p.source.replace(/^.*?:\s*/, '').replace(' and ', ' और ');
const has = (all, ...w) => w.some((x) => all.includes(x));

export function createBrain(random = Math.random) {
  const state = { topic: null, item: null, service: null, tour: -1, jokes: [], last: {} };
  // Which version of an answer to give this time.
  const version = (id, text) => (Array.isArray(text) ? (state.last[id] = ((state.last[id] ?? Math.floor(random() * text.length) - 1) + 1) % text.length) : 0);

  function joke(all = []) {
    if (!state.jokes.length) state.jokes = JOKES.map((_, i) => i).sort(() => random() - 0.5);
    const wanted = state.jokes.findIndex((i) => words(JOKES[i].about).map(stem).some((t) => all.includes(t)));
    const [i] = state.jokes.splice(Math.max(0, wanted), 1);
    state.topic = 'joke';
    return { id: 'joke', pose: JOKES[i].pose, text: JOKES[i].text, say: JOKES_SAY[i], actions: [], chips: ['Another joke', 'Show me the work'] };
  }
  function tour(step) {
    state.tour = step; state.topic = 'tour';
    const s = TOUR[step], last = step === TOUR.length - 1;
    if (last) state.tour = -1;
    return { id: 'tour', touring: true, pose: s.pose, text: s.text, say: TOUR_SAY[step], auto: { go: s.go }, actions: last ? [{ label: 'Done', close: true }] : [{ label: 'Next room', ask: 'Next room' }, { label: 'End the tour', ask: 'End the tour' }], chips: [] };
  }
  function answer(e, ctx) {
    const f = (v) => (typeof v === 'function' ? v(ctx) : v);
    state.topic = e.kind || e.id; state.item = e.item ?? null;
    if (e.kind === 'service') state.service = e.item;
    const text = f(e.text), i = version(e.id, text);
    const say = e.id === 'example' ? exampleSay(ctx.service, (ctx.service ? examples(ctx.service) : [PROJECTS[0], PROJECTS.find((p) => p.video)]).map((p) => p.title)) : spoken(e.id, ctx, i);
    return { id: e.id, pose: e.pose, text: Array.isArray(text) ? text[i] : text, say, actions: [...(f(e.actions) || []), ...(e.ask_nakul ? [askNakul(ctx.asked)] : [])], chips: e.chips || [] };
  }
  const role = (p) => PROJECT_SAY[p.id]?.role ?? p.role;
  const about = (p, text, say, extra = []) => { state.topic = 'project'; state.item = p; return { id: `project:${p.id}`, pose: 'who-me', text, say, actions: [open(p), ...extra], chips: ['Next project', 'How much does it cost?'] }; };

  function one(text) {
    const m = match(text), { all, terms } = m, command = COMMAND.test(text);
    const ctx = { asked: text.trim(), service: m.service?.item };

    if (state.said && /\b(repeat|pardon|say (it|that) again|what did you (just )?say|come again)\b/i.test(text)) return { ...state.said, auto: undefined };

    // Theme and tour are commands, not questions.
    if (/\b(dark|light|black|white)\s+(mode|theme)\b|\b(change|switch|toggle)\b.*\b(theme|colou?rs?|mode)\b|\b(go|turn|make it)\s+(dark|light)\b/i.test(text)) {
      const theme = /\b(light|white)\b/i.test(text) ? 'light' : /\b(dark|black)\b/i.test(text) ? 'dark' : 'other';
      return { id: 'theme', pose: 'thanks', text: theme === 'other' ? 'Theme changed.' : `${theme === 'light' ? 'Light' : 'Dark'} theme is on.`, say: theme === 'other' ? 'Theme बदल दिया।' : `लीजिए, ${theme} theme चालू है।`, auto: { theme }, actions: [{ label: 'Change it back', ask: theme === 'light' ? 'Dark theme' : 'Light theme' }], chips: [] };
    }
    if (has(all, 'tour') || /\bshow me around\b|\bwalk me through\b/i.test(text)) {
      if (has(all, 'end', 'stop', 'exit', 'quit', 'cancel', 'no')) { state.tour = -1; return { id: 'tour-end', pose: 'thanks', text: 'Tour over. Look around as you like, or ask me something.', say: 'Tour ख़त्म। आराम से घूमिए, या मुझसे कुछ पूछिए।', actions: [], chips: ['Show me the work', 'How do we start?'] }; }
      return tour(0);
    }
    if (state.tour >= 0 && terms.length <= 2 && has(all, 'next', 'continu', 'forward', 'yes', 'ok', 'okay')) return tour(state.tour + 1);
    if (state.tour >= 0 && terms.length <= 1 && has(all, 'stop', 'end', 'cancel', 'no')) return one('end the tour');
    if (has(all, 'joke')) return joke(all);
    const room = text.match(/\b(?:take me|bring me|go|jump|walk|back)\s+(?:in)?to\s+(?:the\s+)?(about|work|skills?|tools?|contact)\b|\b(about|work|skills?|tools?|contact)\s+(?:room|hall|section|page)\b/i);
    if (room && command) {
      const go = (room[1] || room[2]).toLowerCase().replace(/^(skill|tool)$/, '$1s'), s = TOUR.find((x) => x.go === go);
      state.topic = go;
      return { id: `room:${go}`, pose: s.pose, text: s.text.replace(/^[^:]+: /, ''), say: TOUR_SAY[TOUR.indexOf(s)].replace(/^.*?, /, 'ये है '), auto: { go }, actions: [], chips: go === 'contact' ? [] : ['Give me a tour', 'What can I ask you?'] };
    }

    // Follow-ups: short sentences that lean on the last answer.
    const again = has(all, 'another', 'next', 'more', 'again', 'other', 'els'), named = m.project || m.service || m.tool;
    // A sentence that is a known question of its own is no follow-up. Only the price of a project that is a product stays with that project.
    const own = !m.project && m.best?.like > 0.9 && !['project', 'service', 'tool'].includes(m.best.e.kind) && !(m.best.e.id === 'price' && state.topic === 'project' && !state.item?.video);
    if (state.topic === 'joke' && again && !own && !named && terms.length <= 2) return joke();
    const p = own ? null : m.project?.item || (state.topic === 'project' && !m.service && !m.tool ? state.item : null), person = m.best?.e.kind === 'person';
    if (p && !person) {
      const next = has(all, 'next', 'another', 'other'), short = m.project || terms.length <= 3;
      if (!m.project && next && short) { const q = PROJECTS[(PROJECTS.indexOf(p) + 1) % PROJECTS.length]; return answer(TOPICS.find((t) => t.item === q), ctx); }
      if (short && has(all, 'role', 'part', 'responsibl') && !has(all, 'time')) return about(p, `On ${p.title}, Nakul did: ${p.role[0].toLowerCase()}${p.role.slice(1)}.`, `${p.title} में Nakul का काम था ${role(p)}।`);
      if (short && (m.project || terms.length <= 1) && has(all, 'who', 'speaker', 'guest', 'person', 'people') && !has(all, 'nakul', 'you')) return about(p, p.source ? `${p.source}. The footage belongs to the podcast creators.` : `${p.title} is Nakul's own project: ${p.role[0].toLowerCase()}${p.role.slice(1)}.`,
        p.source ? `इस podcast में हैं ${people(p)}। Footage podcast creators की है।` : `${p.title} Nakul का अपना project है। काम था ${role(p)}।`);
      if (short && has(all, 'tool', 'softwar') && !m.tool) return about(p, `The site does not say which tools went into ${p.title}. ${p.video ? 'For reels, Nakul uses Premiere Pro, After Effects and ChatGPT.' : 'For websites, Nakul uses Google Stitch, Figma and Claude.'}`,
        `${p.title} में कौन से tools लगे, ये site पर नहीं लिखा है। ${p.video ? 'Reels के लिए Nakul Premiere Pro, After Effects और ChatGPT use करते हैं।' : 'Websites के लिए Nakul Google Stitch, Figma और Claude use करते हैं।'}`);
      if (short && (m.project || terms.length <= 1) && /\b(download|buy|purchase|install|free|price|cost|licen[cs]e|sign ?up|try|access)\b/i.test(text) && !p.video) {
        return about(p, p.link ? `${p.title} is online, so you can open it now. This site does not list a price for it.` : `There is no public link or price for ${p.title} on this site. Ask Nakul for access.`,
          p.link ? `${p.title} online है, आप अभी खोल सकते हैं। इसका price इस site पर नहीं लिखा है।` : `${p.title} का public link या price इस site पर नहीं है। Access के लिए Nakul से पूछ लीजिए।`, p.link ? [{ label: 'Visit the website', href: p.link }] : [askNakul(ctx.asked)]);
      }
      if (!m.project && terms.length <= 2 && !['work', 'project'].some((t) => terms.includes(t)) && has(all, 'link', 'url', 'open', 'play', 'show', 'visit', 'watch')) { const a = about(p, `Here is ${p.title}.`, `ये रहा ${p.title}।`, p.link ? [{ label: 'Visit the website', href: p.link }] : []); a.auto = open(p); return a; }
      if (!m.project && terms.every((t) => t === 'more' || t === 'detail') && has(all, 'more', 'detail', 'this', 'it')) return about(p, `${p.title}. ${p.kind}. Nakul's part: ${p.role[0].toLowerCase()}${p.role.slice(1)}.${p.source ? ` ${p.source}.` : ''}`,
        `${p.title} में Nakul का काम था ${role(p)}।${p.source ? ` Podcast में हैं ${people(p)}।` : ''}`, p.link ? [{ label: 'Visit the website', href: p.link }] : []);
    }
    // "How much is it?" after talking about a service means that service.
    if (!ctx.service && state.service && terms.length <= 2) ctx.service = state.service;
    if (!m.service && state.topic === 'service' && has(all, 'more', 'detail') && terms.length <= 1 && !own && ctx.service) {
      const e = examples(ctx.service);
      return { id: 'service-more', pose: ctx.service.pose, text: `${ctx.service.line} ${e.length ? `You can see it in ${e.map((x) => x.title).join(' and ')}.` : 'There is no example of it on this site yet.'}`,
        say: `${SERVICE_SAY[ctx.service.id]?.line ?? ctx.service.line} ${e.length ? exampleSay(null, e.map((x) => x.title)).replace('शुरुआत', 'इसके example') : 'इस site पर अभी इसका example नहीं है।'}`, actions: [{ label: 'I want this', service: ctx.service.id }, ...e.slice(0, 1).map(open)], chips: ['How much does it cost?'] };
    }

    // Several terms to explain in one question: explain each.
    const defined = m.scored.filter((x) => x.e.define && x.score > 0.36 && x.e.name.some((w) => all.includes(w)));
    if (defined.length > 1 && m.best.e.define) return { ...answer(defined[0].e, ctx), text: defined.slice(0, 3).map((x) => x.e.text).join(' '), say: defined.slice(0, 3).map((x) => spoken(x.e.id)).join(' ') };
    let e = m.best.e;
    // A named project beats a general question, unless it is about hiring or price.
    if (m.named && !['person', 'price', 'time', 'hire', 'offtopic'].includes(e.kind || e.id)) e = m.named;
    else if (has(all, 'show') && m.service && !m.project && !has(all, 'how') && !['mic', 'slow', 'photo', 'notlisted'].includes(e.id)) e = entries.find((x) => x.id === 'example');
    else if (!m.best || m.best.score < 0.25) return null;
    const a = answer(e, ctx);
    a.score = m.best.score;
    const first = a.actions[0];
    if (command && first && !first.href && !first.ask && !first.service && !first.kind) a.auto = first;
    return a;
  }

  const remember = (a) => { state.said = a; return a; };
  return {
    state,
    hello: () => ({ id: 'hello', ...HELLO, say: HELLO_SAY }),
    reply: (text) => remember(respond(text)),
  };

  function respond(text) {
      // Two questions in one message get two answers.
      const parts = text.split(/[?!.\n]+\s+|\s+(?:and|also)\s+(?=(?:what|where|who|how|when|why|which|do|does|can|is|are|tell|show)\b)/i).map((s) => s.trim()).filter((s) => /[\p{L}\p{N}]/u.test(s)).slice(0, 3);
      const got = parts.map(one).filter(Boolean).filter((a, i, all) => all.findIndex((b) => b.id === a.id) === i);
      // A greeting in front of a question does not need its own answer.
      const real = got.length > 1 ? got.filter((a) => !['greet', 'yes', 'thanks'].includes(a.id)) : got;
      const use = real.length ? real : got;
      if (!use.length) { state.topic = 'lost'; return { id: 'lost', pose: LOST.pose, text: LOST.text, say: LOST_SAY, actions: [askNakul(text.trim())], chips: LOST.chips }; }
      if (use.length === 1) return use[0];
      const label = new Set();
      return { ...use.at(-1), id: use.map((a) => a.id).join('+'), text: use.map((a) => a.text).join(' '), say: use.map((a) => a.say ?? a.text).join(' '), actions: use.flatMap((a) => a.actions).filter((x) => !label.has(x.label) && label.add(x.label)).slice(0, 3) };
  }
}
